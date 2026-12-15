// Twinlight Atlas engine: level state, twin-panel rendering with markers,
// particles, hint rings and a magnifier lens, mouse + keyboard marking,
// combo scoring, hearts, the countdown, and every overlay screen.
import { LEVELS, levelDifferences, starsFor } from './levels.js';
import { Rng } from './rng.js';
import { SoundKit } from './audio.js';
import { loadSave, storeSave, recordWin, totalStars } from './save.js';
import { W, H } from './paint-kit.js';

const COMBO_WINDOW_MS = 8000;
const HINT_COST = 150;
const MISTAKE_TIME_PENALTY = 5;

export class TwinlightGame {
  constructor(dom) {
    this.dom = dom;
    this.ctxA = dom.panelA.getContext('2d');
    this.ctxB = dom.panelB.getContext('2d');
    this.save = loadSave();
    this.sound = new SoundKit();
    this.sound.enabled = this.save.sound;
    this.state = 'atlas';           // atlas | playing | paused | won | lost | help
    this.level = null;
    this.diffs = [];
    this.found = new Set();
    this.score = 0;
    this.combo = 0;
    this.lastFindAt = 0;
    this.mistakes = 0;
    this.hintsLeft = 0;
    this.hintsUsed = 0;
    this.hearts = 5;
    this.timeLeft = 0;
    this.timeTotal = 1;
    this.lastTickSecond = -1;
    this.particles = [];
    this.floaters = [];
    this.wrongMarks = [];
    this.hintMark = null;
    this.mouse = { panel: null, x: 0, y: 0, inside: false };
    this.reticle = { panel: 'a', x: W / 2, y: H / 2, visible: false };
    this.lensOn = false;
    this.shakeUntil = 0;
    this.toastTimer = 0;
    this.baseCanvas = document.createElement('canvas');
    this.twinCanvas = document.createElement('canvas');
    this.baseCanvas.width = this.twinCanvas.width = W;
    this.baseCanvas.height = this.twinCanvas.height = H;
    this.bindInput();
    this.syncSoundButton();
    requestAnimationFrame((t) => this.frame(t));
  }

  // ---------- level setup ----------
  startLevel(index) {
    this.level = LEVELS[index];
    this.diffs = levelDifferences(this.level);
    this.found = new Set();
    this.score = 0;
    this.combo = 0;
    this.mistakes = 0;
    this.hintsLeft = this.level.hints;
    this.hintsUsed = 0;
    this.hearts = this.level.hearts;
    this.timeLeft = this.level.seconds;
    this.timeTotal = this.level.seconds;
    this.lastTickSecond = -1;
    this.particles = [];
    this.floaters = [];
    this.wrongMarks = [];
    this.hintMark = null;
    this.reticle = { panel: 'a', x: W / 2, y: H / 2, visible: false };
    const active = new Set(this.diffs.map((d) => d.id));
    const paintInto = (canvas, isTwin) => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, W, H);
      const V = (id, alt, base) => (isTwin && active.has(id) ? alt : base);
      this.level.scene.paint(ctx, V, new Rng(this.level.seed + '-decor'));
    };
    paintInto(this.baseCanvas, false);
    paintInto(this.twinCanvas, true);
    this.dom.levelName.textContent =
      `Postcard ${index + 1} of ${LEVELS.length} · ${this.level.chapter}`;
    this.dom.placeA.textContent = this.level.scene.place;
    this.dom.placeB.textContent = this.level.scene.place;
    this.hideOverlay();
    this.state = 'playing';
    this.buildPips();
    this.syncHud();
    this.toast(`${this.level.scene.name} — ${this.diffs.length} differences are hiding`);
  }

  buildPips() {
    this.dom.remainPips.innerHTML = this.diffs.map(() => '<i></i>').join('');
  }

  // ---------- marking ----------
  markAt(panel, x, y) {
    if (this.state !== 'playing') return 'ignored';
    const hit = this.diffs.find((d) =>
      !this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
    if (hit) {
      this.found.add(hit.id);
      const now = performance.now();
      this.combo = now - this.lastFindAt <= COMBO_WINDOW_MS ? this.combo + 1 : 1;
      this.lastFindAt = now;
      const points = 100 + (this.combo - 1) * 40;
      this.score += points;
      this.sound.find(this.combo - 1);
      this.burst(hit.x, hit.y);
      this.floaters.push({
        x: hit.x, y: hit.y - hit.r - 8, panel,
        text: this.combo > 1 ? `+${points}  combo ×${this.combo}` : `+${points}`,
        born: now,
      });
      if (this.hintMark && this.hintMark.id === hit.id) this.hintMark = null;
      this.syncHud();
      if (this.found.size === this.diffs.length) this.winLevel();
      else this.toast(`Found ${hit.label}! ${this.remaining()} still hiding`);
      return 'found';
    }
    const already = this.diffs.some((d) =>
      this.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
    if (already) {
      this.toast('Already circled — keep hunting');
      return 'already';
    }
    this.mistakes += 1;
    this.combo = 0;
    this.hearts -= 1;
    this.timeLeft = Math.max(0, this.timeLeft - MISTAKE_TIME_PENALTY);
    this.wrongMarks.push({ panel, x, y, born: performance.now() });
    this.shakeUntil = performance.now() + 320;
    this.sound.mistake();
    this.syncHud();
    if (this.hearts <= 0) this.loseLevel('Out of hearts');
    else if (this.timeLeft <= 0) this.loseLevel('Time up');
    else this.toast(`Not there — −${MISTAKE_TIME_PENALTY}s and a heart`);
    return 'mistake';
  }

  remaining() { return this.diffs.length - this.found.size; }

  useHint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return false;
    const hiding = this.diffs.filter((d) => !this.found.has(d.id));
    if (!hiding.length) return false;
    const pick = hiding[Math.floor(Math.random() * hiding.length)];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - HINT_COST);
    this.hintMark = { id: pick.id, x: pick.x, y: pick.y, r: Math.max(46, pick.r + 22), born: performance.now() };
    this.sound.hint();
    this.toast(`Hint: look for ${pick.label} (−${HINT_COST})`);
    this.syncHud();
    return true;
  }

  winLevel() {
    this.state = 'won';
    const timeBonus = Math.round(this.timeLeft) * 10;
    const heartBonus = this.hearts * 50;
    const total = this.score + timeBonus + heartBonus;
    const stars = starsFor({
      secondsLeft: this.timeLeft, secondsTotal: this.timeTotal,
      mistakes: this.mistakes, hintsUsed: this.hintsUsed,
    });
    recordWin(this.save, this.level.index, stars, total, LEVELS.length);
    this.sound.win();
    for (const d of this.diffs) this.burst(d.x, d.y, 10);
    const isLast = this.level.index >= LEVELS.length - 1;
    this.showOverlay(`
      <h2>${this.level.scene.name} <span class="accent">complete!</span></h2>
      <p class="lede">Every twinlight difference found with ${this.formatTime(this.timeLeft)} to spare.</p>
      <div class="result-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div>
      <table class="score-table">
        <tr><td>Finds &amp; combos</td><td>${this.score}</td></tr>
        <tr><td>Time bonus (${Math.round(this.timeLeft)}s × 10)</td><td>+${timeBonus}</td></tr>
        <tr><td>Hearts kept (${this.hearts} × 50)</td><td>+${heartBonus}</td></tr>
        <tr class="total"><td>Postcard score</td><td>${total}</td></tr>
      </table>
      <div class="card-actions">
        ${isLast ? '' : '<button class="btn-primary" data-action="next">Next postcard →</button>'}
        <button data-action="replay">Replay</button>
        <button class="btn-ghost" data-action="atlas">Atlas (${totalStars(this.save)}★)</button>
      </div>`);
  }

  loseLevel(reason) {
    if (this.state !== 'playing') return;
    this.state = 'lost';
    this.sound.lose();
    const missed = this.diffs.filter((d) => !this.found.has(d.id));
    this.showOverlay(`
      <h2>${reason} — <span class="accent">${missed.length} still hiding</span></h2>
      <p class="lede">The dashed rings on both pictures show what slipped past. Study them, then try the postcard again.</p>
      <ul class="review-list">${missed.map((d) => `<li>${d.label}</li>`).join('')}</ul>
      <div class="card-actions">
        <button class="btn-primary" data-action="replay">Try again</button>
        <button data-action="hint-replay">Retry with +1 hint</button>
        <button class="btn-ghost" data-action="atlas">Atlas</button>
      </div>`);
    this.syncHud();
  }

  // ---------- overlays ----------
  showOverlay(html) {
    this.dom.overlayCard.innerHTML = html;
    this.dom.overlay.hidden = false;
    this.dom.overlayCard.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => this.overlayAction(btn.dataset.action));
    });
  }
  hideOverlay() { this.dom.overlay.hidden = true; }

  overlayAction(action) {
    this.sound.click();
    if (action === 'next') this.startLevel(Math.min(LEVELS.length - 1, this.level.index + 1));
    else if (action === 'replay') this.startLevel(this.level.index);
    else if (action === 'hint-replay') {
      this.startLevel(this.level.index);
      this.hintsLeft += 1;
      this.syncHud();
    } else if (action === 'atlas') this.showAtlas();
    else if (action === 'resume') { this.hideOverlay(); this.state = 'playing'; }
    else if (action === 'help') this.showHelp();
    else if (action === 'close-help') {
      if (this.level && (this.state === 'help')) { this.hideOverlay(); this.state = 'playing'; }
      else this.showAtlas();
    }
  }

  showAtlas() {
    this.state = 'atlas';
    const nextIndex = LEVELS.findIndex((l, i) => i < this.save.unlocked && !this.save.stars[i]);
    const cards = LEVELS.map((level, i) => {
      const locked = i >= this.save.unlocked;
      const stars = this.save.stars[i] || 0;
      return `<button class="postcard ${locked ? 'locked' : ''} ${i === nextIndex ? 'next' : ''}"
          data-level="${i}" ${locked ? 'disabled' : ''}>
        <canvas width="300" height="225" data-thumb="${i}"></canvas>
        <span class="pc-body">
          <span class="pc-name">${i + 1}. ${level.scene.name}</span>
          <span class="pc-meta">${level.chapter} · ${level.diffCount} diffs · ${this.formatTime(level.seconds)}</span>
          <span class="pc-stars">${locked ? '🔒 locked' : `${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span>`}</span>
        </span>
      </button>`;
    }).join('');
    this.showOverlay(`
      <h2>The <span class="accent">Twinlight Atlas</span></h2>
      <p class="lede">Sixteen postcards, each printed twice — with a handful of quiet changes in the twin.
      Circle every difference before the clock runs out. You hold <b>${totalStars(this.save)} of 48 stars</b>
      and a best-score total of <b>${this.save.totalScore}</b>.</p>
      <div class="atlas-grid">${cards}</div>
      <div class="card-actions">
        <button class="btn-primary" data-action="play-next">Play ${nextIndex >= 0 ? `postcard ${nextIndex + 1}` : 'postcard 1'} →</button>
        <button data-action="help">How to play</button>
      </div>`);
    // paint each postcard thumbnail from its scene
    this.dom.overlayCard.querySelectorAll('canvas[data-thumb]').forEach((canvas) => {
      const level = LEVELS[Number(canvas.dataset.thumb)];
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(0.5, 0.5);
      level.scene.paint(ctx, (id, alt, base) => base, new Rng(level.seed + '-decor'));
      ctx.restore();
      if (Number(canvas.dataset.thumb) >= this.save.unlocked) {
        ctx.fillStyle = 'rgba(24,36,48,0.45)';
        ctx.fillRect(0, 0, 300, 225);
      }
    });
    this.dom.overlayCard.querySelectorAll('[data-level]').forEach((btn) => {
      btn.addEventListener('click', () => { this.sound.click(); this.startLevel(Number(btn.dataset.level)); });
    });
    const playNext = this.dom.overlayCard.querySelector('[data-action="play-next"]');
    if (playNext) playNext.addEventListener('click', () => {
      this.sound.click();
      this.startLevel(nextIndex >= 0 ? nextIndex : 0);
    });
  }

  showHelp() {
    if (this.state === 'playing') this.state = 'help';
    this.showOverlay(`
      <h2>How to <span class="accent">play</span></h2>
      <p class="lede">Two prints of the same postcard sit side by side. The twin hides a set of small
      changes — a colour swapped, an object missing, a light gone out. Find them all.</p>
      <div class="help-cols">
        <div><b>Mark</b> — click a difference on <b>either</b> picture. Rings appear on both.</div>
        <div><b>Keyboard</b> — <kbd>←↑↓→</kbd> move the reticle, <kbd>Tab</kbd> switch picture, <kbd>Enter</kbd> mark.</div>
        <div><b>Combo</b> — finds within 8 seconds chain: +100, +140, +180… and the chime climbs.</div>
        <div><b>Mistakes</b> — a wrong click costs a heart and 5 seconds. Lose all hearts and the postcard wins.</div>
        <div><b>Hint</b> — <kbd>H</kbd> rings one hiding difference for 150 points.</div>
        <div><b>Lens</b> — <kbd>Z</kbd> toggles a magnifier that follows your mouse for the sneaky ones.</div>
        <div><b>Stars</b> — finish for ★, finish fast for ★★, fast + clean + no hints for ★★★.</div>
        <div><b>Pause</b> — <kbd>P</kbd> freezes the clock. <kbd>M</kbd> mutes. <kbd>Esc</kbd> returns to the atlas.</div>
      </div>
      <div class="card-actions">
        <button class="btn-primary" data-action="close-help">Back to the hunt</button>
      </div>`);
  }

  pauseGame() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.showOverlay(`
      <h2>Paused</h2>
      <p class="lede">The postcards are covered and the clock is stopped at ${this.formatTime(this.timeLeft)}.
      ${this.remaining()} difference${this.remaining() === 1 ? '' : 's'} still hiding in ${this.level.scene.name}.</p>
      <div class="card-actions">
        <button class="btn-primary" data-action="resume">Resume</button>
        <button data-action="replay">Restart postcard</button>
        <button class="btn-ghost" data-action="atlas">Atlas</button>
      </div>`);
  }

  // ---------- HUD ----------
  formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  syncHud() {
    const d = this.dom;
    d.remainCount.textContent = this.level ? this.remaining() : '–';
    d.remainTotal.textContent = this.level ? ` of ${this.diffs.length} left` : '';
    [...d.remainPips.children].forEach((pip, i) => {
      pip.classList.toggle('found', i < this.found.size);
    });
    d.scoreValue.textContent = this.score;
    const comboLive = performance.now() - this.lastFindAt <= COMBO_WINDOW_MS;
    d.comboValue.textContent = this.combo > 1 && comboLive ? `combo ×${this.combo}` : '';
    d.timeValue.textContent = this.level ? this.formatTime(this.timeLeft) : '–';
    const frac = this.level ? Math.max(0, this.timeLeft / this.timeTotal) : 1;
    d.timeFill.style.width = `${frac * 100}%`;
    d.timeStat.classList.toggle('danger', this.state === 'playing' && this.timeLeft <= 15);
    const maxHearts = this.level ? this.level.hearts : 5;
    d.heartsValue.innerHTML =
      '♥'.repeat(Math.max(0, this.hearts)) +
      `<span class="lost">${'♥'.repeat(Math.max(0, maxHearts - this.hearts))}</span>`;
    d.mistakeValue.textContent = this.mistakes ? `${this.mistakes} mistake${this.mistakes === 1 ? '' : 's'}` : 'no mistakes yet';
    d.hintCount.textContent = `(${this.hintsLeft})`;
    d.btnHint.disabled = this.state !== 'playing' || this.hintsLeft <= 0;
    d.progressLine.textContent = this.level
      ? `Found ${this.found.size} of ${this.diffs.length} in ${this.level.scene.name} — ${this.remaining()} still hiding.`
      : 'Pick a postcard from the atlas.';
  }

  syncSoundButton() {
    this.dom.btnSound.setAttribute('aria-pressed', String(this.sound.enabled));
    this.dom.btnSound.textContent = this.sound.enabled ? '♪ Sound' : '♪ Muted';
  }

  toast(message) {
    this.dom.toast.textContent = message;
    this.dom.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.dom.toast.classList.remove('show'), 2400);
  }

  // ---------- effects ----------
  burst(x, y, count = 22) {
    const colors = ['#f2b134', '#e4572e', '#2a9d8f', '#ffffff', '#ffd166'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 2.4;
      this.particles.push({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.9,
        life: 1, decay: 0.014 + Math.random() * 0.02,
        r: 2 + Math.random() * 3.4, color: colors[i % colors.length],
      });
    }
  }

  // ---------- frame loop ----------
  frame(now) {
    const dt = Math.min(0.05, (now - (this.lastFrame || now)) / 1000);
    this.lastFrame = now;
    if (this.state === 'playing') {
      this.timeLeft -= dt;
      const whole = Math.ceil(this.timeLeft);
      if (whole !== this.lastTickSecond) {
        this.lastTickSecond = whole;
        if (whole <= 10 && whole > 0) this.sound.tick();
        this.syncHud();
      }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.loseLevel('Time up');
      }
    }
    this.drawPanel(this.ctxA, this.baseCanvas, 'a', now);
    this.drawPanel(this.ctxB, this.twinCanvas, 'b', now);
    const shaking = now < this.shakeUntil;
    const offset = shaking ? Math.sin(now / 18) * 5 : 0;
    this.dom.stage.style.transform = offset ? `translateX(${offset}px)` : '';
    requestAnimationFrame((t) => this.frame(t));
  }

  drawPanel(ctx, source, panel, now) {
    ctx.clearRect(0, 0, W, H);
    if (this.state === 'paused') {
      ctx.fillStyle = '#22384a';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f6ecd9';
      ctx.font = '700 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', W / 2, H / 2);
      return;
    }
    ctx.drawImage(source, 0, 0);
    // found markers on both panels
    for (const d of this.diffs) {
      if (this.found.has(d.id)) this.drawFoundRing(ctx, d, now);
      else if (this.state === 'lost') this.drawMissedRing(ctx, d, now);
    }
    if (this.hintMark && this.state === 'playing') this.drawHintRing(ctx, now);
    for (const mark of this.wrongMarks) {
      if (mark.panel === panel) this.drawWrongMark(ctx, mark, now);
    }
    this.wrongMarks = this.wrongMarks.filter((m) => now - m.born < 900);
    // particles fly on both panels (they celebrate the pair)
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      if (panel === 'a') {
        p.x += p.vx; p.y += p.vy; p.vy += 0.055; p.life -= p.decay;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of this.floaters) {
      const age = (now - f.born) / 1400;
      if (age >= 1) continue;
      ctx.globalAlpha = 1 - age;
      ctx.font = '800 21px "Avenir Next", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18,36,46,0.85)';
      const y = f.y - age * 44;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(f.text, f.x, y);
    }
    ctx.globalAlpha = 1;
    this.floaters = this.floaters.filter((f) => now - f.born < 1400);
    if (this.reticle.visible && this.reticle.panel === panel && this.state === 'playing') {
      this.drawReticle(ctx, now);
    }
    if (this.lensOn && this.mouse.inside && this.mouse.panel === panel && this.state === 'playing') {
      this.drawLens(ctx, source);
    }
  }

  drawFoundRing(ctx, d, now) {
    const pulse = 1 + Math.sin(now / 260 + d.x) * 0.045;
    const r = (d.r + 7) * pulse;
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    // check badge at the ring's shoulder
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 4.6, by + 0.4);
    ctx.lineTo(bx - 1.2, by + 3.8);
    ctx.lineTo(bx + 5, by - 3.8);
    ctx.stroke();
  }

  drawMissedRing(ctx, d, now) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -now / 40;
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = '#e5484d';
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 8, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  drawHintRing(ctx, now) {
    const age = (now - this.hintMark.born) / 2600;
    if (age >= 1) { this.hintMark = null; return; }
    const wave = (now / 620) % 1;
    for (const [r, alpha] of [
      [this.hintMark.r * (0.55 + wave * 0.6), 0.85 * (1 - wave)],
      [this.hintMark.r * 0.62, 0.9],
    ]) {
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = `rgba(242,177,52,${alpha * (1 - age * 0.4)})`;
      ctx.beginPath(); ctx.arc(this.hintMark.x, this.hintMark.y, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#f2b134';
    ctx.font = '800 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', this.hintMark.x, this.hintMark.y - this.hintMark.r * 0.62 - 8);
  }

  drawWrongMark(ctx, mark, now) {
    const age = (now - mark.born) / 900;
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#e5484d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s); ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s); ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  drawReticle(ctx, now) {
    const { x, y } = this.reticle;
    const r = 21 + Math.sin(now / 200) * 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2a9d8f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * (r + 3), y + dy * (r + 3));
      ctx.lineTo(x + dx * (r + 11), y + dy * (r + 11));
      ctx.stroke();
    }
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
  }

  drawLens(ctx, source) {
    const { x, y } = this.mouse;
    const R = 82;
    const zoom = 2.15;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#f6ecd9';
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
    ctx.drawImage(source,
      x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      x - R, y - R, R * 2, R * 2);
    // markers stay visible inside the lens, magnified with the picture
    for (const d of this.diffs) {
      if (!this.found.has(d.id)) continue;
      const lx = x + (d.x - x) * zoom;
      const ly = y + (d.y - y) * zoom;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#e4572e';
      ctx.beginPath(); ctx.arc(lx, ly, (d.r + 7) * zoom, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#33261a';
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#f2b134';
    ctx.beginPath(); ctx.arc(x, y, R - 4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#33261a';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + R * 0.72, y + R * 0.72);
    ctx.lineTo(x + R * 0.72 + 34, y + R * 0.72 + 34);
    ctx.stroke();
  }

  // ---------- input ----------
  bindInput() {
    const panelPoint = (canvas, event) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * W,
        y: ((event.clientY - rect.top) / rect.height) * H,
      };
    };
    for (const [canvas, panel] of [[this.dom.panelA, 'a'], [this.dom.panelB, 'b']]) {
      canvas.addEventListener('pointermove', (event) => {
        const p = panelPoint(canvas, event);
        this.mouse = { panel, x: p.x, y: p.y, inside: true };
      });
      canvas.addEventListener('pointerleave', () => { this.mouse.inside = false; });
      canvas.addEventListener('pointerdown', (event) => {
        this.sound.ensure();
        const p = panelPoint(canvas, event);
        this.reticle.panel = panel;
        this.markAt(panel, p.x, p.y);
      });
    }
    this.dom.btnHint.addEventListener('click', () => this.useHint());
    this.dom.btnLens.addEventListener('click', () => this.toggleLens());
    this.dom.btnPause.addEventListener('click', () => {
      if (this.state === 'playing') this.pauseGame();
      else if (this.state === 'paused') this.overlayAction('resume');
    });
    this.dom.btnHelp.addEventListener('click', () => this.showHelp());
    this.dom.btnAtlas.addEventListener('click', () => this.showAtlas());
    this.dom.btnSound.addEventListener('click', () => this.toggleSound());
    window.addEventListener('keydown', (event) => this.onKey(event));
  }

  toggleLens() {
    this.lensOn = !this.lensOn;
    this.dom.btnLens.setAttribute('aria-pressed', String(this.lensOn));
    this.toast(this.lensOn ? 'Magnifier on — hover a picture' : 'Magnifier off');
  }

  toggleSound() {
    this.sound.enabled = !this.sound.enabled;
    this.save.sound = this.sound.enabled;
    storeSave(this.save);
    this.syncSoundButton();
    if (this.sound.enabled) this.sound.click();
  }

  onKey(event) {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === 'm') { this.toggleSound(); return; }
    if (key === 'escape') { this.showAtlas(); return; }
    if (key === '?' || key === 'f1') { this.showHelp(); return; }
    if (this.state === 'paused' && (key === 'p' || key === 'enter')) { this.overlayAction('resume'); return; }
    if (this.state !== 'playing') return;
    const step = event.shiftKey ? 42 : 17;
    const moves = {
      arrowleft: [-step, 0], a: [-step, 0],
      arrowright: [step, 0], d: [step, 0],
      arrowup: [0, -step], w: [0, -step],
      arrowdown: [0, step], s: [0, step],
    };
    if (moves[key]) {
      this.reticle.visible = true;
      this.reticle.x = Math.min(W - 8, Math.max(8, this.reticle.x + moves[key][0]));
      this.reticle.y = Math.min(H - 8, Math.max(8, this.reticle.y + moves[key][1]));
    } else if (key === 'tab') {
      event.preventDefault();
      this.reticle.visible = true;
      this.reticle.panel = this.reticle.panel === 'a' ? 'b' : 'a';
      this.toast(this.reticle.panel === 'a' ? 'Reticle on the Original' : 'Reticle on the Twin');
    } else if (key === 'enter' || key === ' ') {
      this.sound.ensure();
      this.reticle.visible = true;
      this.markAt(this.reticle.panel, this.reticle.x, this.reticle.y);
    } else if (key === 'h') this.useHint();
    else if (key === 'z') this.toggleLens();
    else if (key === 'p') this.pauseGame();
  }
}
