// Shared drawing primitives for the postcard painters. Everything is drawn
// with flat shapes, soft gradients and a little grain — no image assets,
// so the twin pictures can differ by exactly one parameter at a time.

export const W = 600;
export const H = 450;

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function arcStroke(ctx, x, y, r, a0, a1, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a1);
  ctx.stroke();
}

// A puffy storybook cloud built from overlapping ellipses.
export function cloud(ctx, x, y, s, color, shade) {
  ellipse(ctx, x, y + 6 * s, 44 * s, 15 * s, shade);
  ellipse(ctx, x - 26 * s, y + 2 * s, 26 * s, 14 * s, color);
  ellipse(ctx, x + 4 * s, y - 8 * s, 30 * s, 19 * s, color);
  ellipse(ctx, x + 30 * s, y + 1 * s, 24 * s, 13 * s, color);
  ellipse(ctx, x, y + 7 * s, 42 * s, 12 * s, color);
}

// Distant hill / dune silhouette with a wavy ridge.
export function ridge(ctx, baseY, amp, color, phase = 0, wavelength = 190) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) {
    const y = baseY + Math.sin((x / wavelength) * Math.PI * 2 + phase) * amp
      + Math.sin((x / 61) * Math.PI * 2 + phase * 2.3) * amp * 0.28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

// Pine tree: trunk plus three stacked, slightly drooping tiers.
export function pine(ctx, x, y, s, dark, light) {
  rect(ctx, x - 2.4 * s, y - 12 * s, 4.8 * s, 13 * s, '#5d4028');
  for (let i = 0; i < 3; i++) {
    const wdt = (30 - i * 7) * s;
    const top = y - (34 + i * 17) * s;
    const bot = y - (8 + i * 15) * s;
    poly(ctx, [[x - wdt / 2, bot], [x, top], [x + wdt / 2, bot]], i % 2 ? light : dark);
    poly(ctx, [[x, top], [x + wdt / 2, bot], [x + wdt * 0.12, bot]], light);
  }
}

// Round leafy tree with a few highlight blobs.
export function leafyTree(ctx, x, y, s, dark, light, fruit = null) {
  rect(ctx, x - 3 * s, y - 26 * s, 6 * s, 27 * s, '#6b4a2f');
  line(ctx, x, y - 24 * s, x - 13 * s, y - 40 * s, '#6b4a2f', 4 * s);
  line(ctx, x, y - 26 * s, x + 12 * s, y - 42 * s, '#6b4a2f', 4 * s);
  circle(ctx, x, y - 52 * s, 27 * s, dark);
  circle(ctx, x - 20 * s, y - 40 * s, 19 * s, dark);
  circle(ctx, x + 20 * s, y - 40 * s, 19 * s, dark);
  circle(ctx, x - 9 * s, y - 60 * s, 16 * s, light);
  circle(ctx, x + 13 * s, y - 50 * s, 13 * s, light);
  if (fruit) {
    for (const [fx, fy] of [[-16, -48], [4, -66], [18, -38], [-4, -40], [12, -58]]) {
      circle(ctx, x + fx * s, y + fy * s, 3.2 * s, fruit);
    }
  }
}

// Little house: walls, pitched roof, door, two windows (lit flag per window).
export function house(ctx, x, y, w, h, wall, roof, litWindows = [true, true], trim = '#fff6e3') {
  rect(ctx, x, y - h, w, h, wall);
  poly(ctx, [[x - w * 0.09, y - h], [x + w / 2, y - h - w * 0.42], [x + w * 1.09, y - h]], roof);
  rect(ctx, x + w * 0.42, y - h * 0.52, w * 0.17, h * 0.52, '#6b4a2f');
  circle(ctx, x + w * 0.545, y - h * 0.27, Math.max(1.6, w * 0.022), '#f2b134');
  const win = (wx, lit) => {
    rect(ctx, wx - 1.5, y - h * 0.78 - 1.5, w * 0.19 + 3, h * 0.3 + 3, trim);
    rect(ctx, wx, y - h * 0.78, w * 0.19, h * 0.3, lit ? '#ffd166' : '#33566b');
    line(ctx, wx + w * 0.095, y - h * 0.78, wx + w * 0.095, y - h * 0.48, trim, 1.6);
  };
  win(x + w * 0.1, litWindows[0]);
  win(x + w * 0.71, litWindows[1]);
}

// Pennant flag on a pole; wave makes the cloth flutter to the right.
export function flag(ctx, x, y, s, color, wave = 0) {
  line(ctx, x, y, x, y - 34 * s, '#4a3626', 2.6 * s);
  circle(ctx, x, y - 35 * s, 2.6 * s, '#f2b134');
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * s);
  ctx.quadraticCurveTo(x + 14 * s, y - (34 + wave) * s, x + 27 * s, y - (28 + wave) * s);
  ctx.quadraticCurveTo(x + 14 * s, y - (23 + wave * 0.4) * s, x, y - 20 * s);
  ctx.closePath();
  ctx.fill();
}

// A gull / bird silhouette: two arcs meeting at the body.
export function bird(ctx, x, y, s, color, flap = 0) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y - flap * s);
  ctx.quadraticCurveTo(x - 5 * s, y - (6 + flap) * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - (6 + flap) * s, x + 13 * s, y - flap * s);
  ctx.stroke();
}

// Sitting cat silhouette with a curling tail — a recurring Twinlight motif.
export function cat(ctx, x, y, s, color, tailUp = true, eyeColor = '#ffd166') {
  ellipse(ctx, x, y - 9 * s, 10 * s, 11 * s, color);            // body
  circle(ctx, x + 2 * s, y - 24 * s, 8 * s, color);             // head
  poly(ctx, [[x - 4 * s, y - 29 * s], [x - 3 * s, y - 37 * s], [x + 2 * s, y - 31 * s]], color);
  poly(ctx, [[x + 4 * s, y - 31 * s], [x + 9 * s, y - 37 * s], [x + 10 * s, y - 28 * s]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y - 3 * s);
  if (tailUp) ctx.quadraticCurveTo(x - 20 * s, y - 8 * s, x - 17 * s, y - 24 * s);
  else ctx.quadraticCurveTo(x - 21 * s, y + 1 * s, x - 26 * s, y - 5 * s);
  ctx.stroke();
  circle(ctx, x + 5 * s, y - 25 * s, 1.3 * s, eyeColor);
  ellipse(ctx, x + 6 * s, y - 1.5 * s, 7 * s, 2.6 * s, color);  // paws
}

// Paper grain + vignette so both panels feel like one printed postcard.
export function finishPostcard(ctx, rng, tint = 'rgba(60,35,10,') {
  for (let i = 0; i < 420; i++) {
    const x = rng.float(0, W);
    const y = rng.float(0, H);
    ctx.fillStyle = `${tint}${rng.float(0.015, 0.05).toFixed(3)})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.52, W / 2, H / 2, H * 0.98);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,12,4,0.20)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

// String of bunting between two points; `missing` drops one pennant.
export function bunting(ctx, x1, y1, x2, y2, sag, colors, missing = -1) {
  ctx.strokeStyle = 'rgba(60,40,20,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    if (i === missing) continue;
    const t = (i + 0.5) / n;
    const mx = (x1 + x2) / 2;
    const my = Math.max(y1, y2) + sag;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    poly(ctx, [[px - 8, py], [px + 8, py], [px, py + 17]], colors[i % colors.length]);
  }
}

// Lamp post with a warm glow; `lit` toggles the bulb.
export function lamp(ctx, x, y, s, lit, postColor = '#2e3a42') {
  line(ctx, x, y, x, y - 52 * s, postColor, 4 * s);
  arcStroke(ctx, x + 7 * s, y - 52 * s, 7 * s, Math.PI, Math.PI * 1.9, postColor, 3.4 * s);
  if (lit) {
    const g = ctx.createRadialGradient(x + 14 * s, y - 46 * s, 1, x + 14 * s, y - 46 * s, 26 * s);
    g.addColorStop(0, 'rgba(255,209,102,0.85)');
    g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + 14 * s, y - 46 * s, 26 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  circle(ctx, x + 14 * s, y - 46 * s, 5 * s, lit ? '#ffd166' : '#5b6b73');
  poly(ctx, [[x + 7 * s, y - 50 * s], [x + 21 * s, y - 50 * s], [x + 14 * s, y - 58 * s]], postColor);
}
