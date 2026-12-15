// Boot: wire the DOM into the engine, open the atlas, and expose a small
// inspection hook (used by the maker's screenshot script; harmless in play).
import { TwinlightGame } from './game.js';
import { LEVELS, levelDifferences } from './levels.js';

const byId = (id) => document.getElementById(id);

const game = new TwinlightGame({
  stage: byId('stage'),
  panelA: byId('panel-a'),
  panelB: byId('panel-b'),
  levelName: byId('level-name'),
  placeA: byId('place-a'),
  placeB: byId('place-b'),
  remainCount: byId('remain-count'),
  remainTotal: byId('remain-total'),
  remainPips: byId('remain-pips'),
  scoreValue: byId('score-value'),
  comboValue: byId('combo-value'),
  timeValue: byId('time-value'),
  timeFill: byId('time-fill'),
  timeStat: document.querySelector('.stat-time'),
  heartsValue: byId('hearts-value'),
  mistakeValue: byId('mistake-value'),
  hintCount: byId('hint-count'),
  btnHint: byId('btn-hint'),
  btnLens: byId('btn-lens'),
  btnPause: byId('btn-pause'),
  btnHelp: byId('btn-help'),
  btnSound: byId('btn-sound'),
  btnAtlas: byId('btn-atlas'),
  progressLine: byId('progress-line'),
  toast: byId('toast'),
  overlay: byId('overlay'),
  overlayCard: byId('overlay-card'),
});

// ?level=N jumps straight into a postcard (handy for sharing a challenge).
const params = new URLSearchParams(location.search);
const jump = Number(params.get('level'));
if (Number.isInteger(jump) && jump >= 1 && jump <= LEVELS.length) {
  game.save.unlocked = Math.max(game.save.unlocked, jump);
  game.startLevel(jump - 1);
} else {
  game.startLevel(0);   // paint a postcard behind the atlas card
  game.showAtlas();
}

window.__twinlight = {
  game,
  levels: LEVELS.map((l) => ({
    index: l.index, name: l.name, diffCount: l.diffCount, seconds: l.seconds,
  })),
  differences: (i) => levelDifferences(LEVELS[i]).map((d) => ({ ...d })),
  state: () => ({
    state: game.state,
    level: game.level ? game.level.index : null,
    found: [...game.found],
    remaining: game.level ? game.remaining() : null,
    score: game.score,
    hearts: game.hearts,
    timeLeft: Math.round(game.timeLeft),
  }),
};
