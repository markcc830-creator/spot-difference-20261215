// Postcard 2 — Pinecrest Village, a spring morning under snowy peaks.
import {
  W, H, skyGradient, circle, ellipse, rect, roundRect, poly, line,
  cloud, ridge, pine, leafyTree, house, flag, bird, cat, bunting, finishPostcard,
} from './paint-kit.js';

export const alpineScene = {
  id: 'alpine',
  name: 'Pinecrest Village',
  place: 'Pinecrest · spring morning',
  tagline: 'Chalets, church bells and one very smug village cat.',
  diffs: [
    { id: 'roof', x: 152, y: 282, r: 38, label: 'a chalet roof colour' },
    { id: 'cablecar', x: 458, y: 132, r: 32, label: 'the cable-car cabin' },
    { id: 'clock', x: 300, y: 160, r: 27, label: 'the church clock time' },
    { id: 'snowcap', x: 512, y: 92, r: 36, label: 'the snow on the far peak' },
    { id: 'smoke', x: 420, y: 228, r: 30, label: 'chimney smoke' },
    { id: 'sheep', x: 196, y: 404, r: 28, label: 'an extra sheep' },
    { id: 'pine', x: 58, y: 322, r: 38, label: 'a missing pine tree' },
    { id: 'church-flag', x: 316, y: 86, r: 24, label: 'the church spire flag' },
    { id: 'window', x: 412, y: 322, r: 22, label: 'a chalet window light' },
    { id: 'sign', x: 252, y: 396, r: 26, label: 'the signpost arrow' },
    { id: 'cow-spot', x: 494, y: 390, r: 28, label: "the cow's spots" },
    { id: 'flowers', x: 356, y: 428, r: 30, label: 'the flower patch colour' },
    { id: 'bird', x: 182, y: 76, r: 24, label: 'an extra bird' },
    { id: 'fence', x: 544, y: 420, r: 24, label: 'a missing fence plank' },
  ],
  paint(ctx, V, rng) {
    skyGradient(ctx, [[0, '#7ec8e3'], [0.45, '#bfe6f2'], [0.75, '#fdf3d8'], [1, '#fdeec9']]);
    // morning sun with soft rays, top-left
    const glow = ctx.createRadialGradient(84, 70, 4, 84, 70, 110);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)');
    glow.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 220, 200);
    circle(ctx, 84, 70, 27, '#ffd94d');
    circle(ctx, 84, 70, 21, '#ffe98a');
    cloud(ctx, 240, 58, 0.85, '#ffffff', '#cfe8f2');
    cloud(ctx, 430, 44, 0.65, '#ffffff', '#cfe8f2');
    cloud(ctx, 540, 128, 0.55, '#fdf6e3', '#d8e6ee');
    bird(ctx, 150, 120, 0.85, '#3a5a6b', 2);
    bird(ctx, 386, 96, 0.75, '#3a5a6b', -2);
    if (V('bird', true, false)) bird(ctx, 182, 76, 1, '#2e4a5a', 3);

    // three snowy peaks
    const peak = (x, topY, w, rock, snowDepth) => {
      poly(ctx, [[x - w / 2, 300], [x, topY], [x + w / 2, 300]], rock);
      poly(ctx, [[x, topY], [x + w / 2, 300], [x + w * 0.14, 300]], 'rgba(30,50,80,0.20)');
      const sy = topY + snowDepth;
      const sw = (w / 2) * (snowDepth / (300 - topY));
      poly(ctx, [
        [x - sw, sy], [x, topY], [x + sw, sy],
        [x + sw * 0.55, sy - 9], [x + sw * 0.18, sy + 3], [x - sw * 0.3, sy - 7],
      ], '#ffffff');
    };
    peak(96, 108, 300, '#7d94b8', 58);
    peak(312, 66, 340, '#6b86ad', 72);
    peak(512, 96, 300, '#7d94b8', V('snowcap', 26, 64));
    // pine-forested foothills
    ridge(ctx, 292, 14, '#4a7d5e', 0.6, 240);
    for (let i = 0; i < 42; i++) {
      const x = rng.float(4, W - 4);
      const y = 296 + rng.float(-8, 26);
      pine(ctx, x, y, rng.float(0.34, 0.55), '#35634a', '#47855f');
    }
    ridge(ctx, 330, 10, '#67a86b', 2.2, 300);

    // cable car line sweeping down from the right peak
    line(ctx, 600, 66, 372, 196, 'rgba(46,58,66,0.8)', 2.2);
    line(ctx, 600, 78, 372, 208, 'rgba(46,58,66,0.55)', 1.6);
    rect(ctx, 366, 196, 9, 44, '#5d4a38');                       // pylon
    line(ctx, 358, 200, 384, 200, '#5d4a38', 4);
    line(ctx, 458, 122, 458, 140, '#2e3a42', 4);                // hanger
    const cabin = V('cablecar', '#2a9d8f', '#e4572e');
    roundRect(ctx, 432, 140, 52, 40, 8, cabin);
    roundRect(ctx, 438, 147, 40, 18, 4, '#cfeef7');
    line(ctx, 458, 147, 458, 165, cabin, 3);
    rect(ctx, 432, 172, 52, 5, 'rgba(0,0,0,0.18)');

    // village: church in the middle, chalets either side
    const chalet = (x, y, w, h, wall, roof, lit) => {
      rect(ctx, x, y - h, w, h, wall);
      for (let i = 1; i < 4; i++) line(ctx, x, y - h + (h / 4) * i, x + w, y - h + (h / 4) * i, 'rgba(90,60,30,0.25)', 1.6);
      poly(ctx, [[x - w * 0.14, y - h + 4], [x + w / 2, y - h - w * 0.4], [x + w * 1.14, y - h + 4]], roof);
      rect(ctx, x + w * 0.06, y - h * 0.34, w * 0.88, 5, '#7a5c3e');   // balcony
      for (let i = 0; i < 6; i++) line(ctx, x + w * (0.1 + i * 0.16), y - h * 0.34, x + w * (0.1 + i * 0.16), y - h * 0.34 + 11, '#7a5c3e', 2);
      rect(ctx, x + w * 0.42, y - h * 0.42, w * 0.17, h * 0.42, '#5d4028');
      const win = (wx, on) => {
        rect(ctx, wx - 2, y - h * 0.8 - 2, w * 0.17 + 4, h * 0.24 + 4, '#fff6e3');
        rect(ctx, wx, y - h * 0.8, w * 0.17, h * 0.24, on ? '#ffd166' : '#4a7d9e');
        rect(ctx, wx - 2, y - h * 0.8 + h * 0.24 + 2, w * 0.17 + 4, 5, '#e4572e'); // flower box
      };
      win(x + w * 0.12, lit[0]);
      win(x + w * 0.7, lit[1]);
    };
    chalet(104, 356, 96, 74, '#a9744a', V('roof', '#2a7d8f', '#8a3b2e'), [true, false]);
    chalet(398, 360, 92, 70, '#b9834f', '#6b4a6e', [V('window', false, true), true]);
    house(ctx, 214, 362, 52, 46, '#f2e3c9', '#b3502e', [true, true]);
    house(ctx, 500, 366, 56, 48, '#e8dcc0', '#3d6b5e', [false, true]);
    // chimney smoke curling from the right chalet
    rect(ctx, 462, 262, 11, 22, '#8a7a68');
    if (V('smoke', false, true)) {
      for (let i = 0; i < 5; i++) {
        circle(ctx, 468 + i * 5, 254 - i * 13, 6 + i * 2.6, `rgba(255,255,255,${0.75 - i * 0.13})`);
      }
    }
    rect(ctx, 138, 252, 10, 20, '#8a7a68');

    // church: nave, tower, spire, clock
    rect(ctx, 268, 300, 66, 62, '#fdf6e3');
    poly(ctx, [[262, 300], [301, 272], [340, 300]], '#8a3b2e');
    rect(ctx, 284, 196, 34, 110, '#f7ecd2');
    rect(ctx, 284, 196, 34, 10, '#e3d2ae');
    poly(ctx, [[280, 196], [301, 128], [322, 196]], '#2e6b7d');
    line(ctx, 301, 128, 301, 104, '#5d4028', 3);
    flag(ctx, 301, 104, 0.72, V('church-flag', '#f2b134', '#e4572e'), 1);
    circle(ctx, 301, 160, 16, '#ffffff');
    ctx.strokeStyle = '#5d4028';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(301, 160, 16, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, 301 + Math.sin(a) * 12.5, 160 - Math.cos(a) * 12.5,
        301 + Math.sin(a) * 14.5, 160 - Math.cos(a) * 14.5, '#5d4028', 1.8);
    }
    const hourAngle = V('clock', 5.6, 2.1);   // alt: nearly six, base: just past ten
    line(ctx, 301, 160, 301 + Math.sin(hourAngle) * 9, 160 - Math.cos(hourAngle) * 9, '#33261a', 3.2);
    line(ctx, 301, 160, 301 + Math.sin(0.5) * 13, 160 - Math.cos(0.5) * 13, '#33261a', 2.2);
    circle(ctx, 301, 160, 2.2, '#e4572e');
    // arched church window + door
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath();
    ctx.moveTo(294, 292);
    ctx.lineTo(294, 266);
    ctx.quadraticCurveTo(301, 254, 308, 266);
    ctx.lineTo(308, 292);
    ctx.closePath();
    ctx.fill();
    line(ctx, 301, 258, 301, 292, '#fdf6e3', 2);
    poly(ctx, [[292, 362], [292, 336], [301, 328], [310, 336], [310, 362]], '#5d4028');

    // festival bunting across the square
    bunting(ctx, 200, 322, 268, 306, 20, ['#e4572e', '#f2b134', '#2a9d8f', '#7d4a9e']);
    bunting(ctx, 334, 306, 398, 322, 20, ['#2a9d8f', '#e4572e', '#f2b134', '#e5484d']);

    // foreground meadow, winding path, flowers
    const meadow = ctx.createLinearGradient(0, 356, 0, H);
    meadow.addColorStop(0, '#7fbf6e');
    meadow.addColorStop(1, '#4e9a52');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, 360, W, H - 360);
    ctx.fillStyle = '#e8d9ae';
    ctx.beginPath();
    ctx.moveTo(288, 362);
    ctx.quadraticCurveTo(310, 398, 268, 450);
    ctx.lineTo(348, 450);
    ctx.quadraticCurveTo(336, 402, 320, 362);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 90; i++) {
      const x = rng.float(4, W - 4);
      const y = rng.float(368, 446);
      const c = rng.pick(['#ffffff', '#ffd94d', '#f2a7c3', '#c3a6e8']);
      circle(ctx, x, y, rng.float(1.6, 2.8), c);
    }
    // the flower patch whose colour can change
    const patch = V('flowers', '#7d4a9e', '#e5484d');
    for (let i = 0; i < 16; i++) {
      const x = 356 + rng.float(-30, 30);
      const y = 428 + rng.float(-9, 11);
      line(ctx, x, y + 6, x, y, '#3d7d44', 1.8);
      circle(ctx, x, y - 2, 3.6, patch);
      circle(ctx, x, y - 2, 1.4, '#fff3cf');
    }

    // edge pines framing the postcard
    if (V('pine', false, true)) pine(ctx, 58, 372, 1.5, '#2e5e42', '#3f7d55');
    pine(ctx, 22, 392, 1.15, '#35634a', '#47855f');
    pine(ctx, 572, 378, 1.45, '#2e5e42', '#3f7d55');
    leafyTree(ctx, 556, 352, 0.95, '#4e9a52', '#7fbf6e', '#e4572e');

    // sheep grazing left, cow right
    const sheep = (x, y, s, flip) => {
      ellipse(ctx, x, y - 14 * s, 21 * s, 14 * s, '#fdfaf2');
      for (const [bx, by, br] of [[-12, -22, 9], [0, -27, 10], [12, -22, 9], [-6, -14, 9], [8, -14, 9]]) {
        circle(ctx, x + bx * s, y + by * s, br * s, '#fdfaf2');
      }
      ellipse(ctx, x + flip * 24 * s, y - 18 * s, 7.5 * s, 6 * s, '#4a4038');
      circle(ctx, x + flip * 26 * s, y - 20 * s, 1.5 * s, '#ffffff');
      line(ctx, x - 10 * s, y - 6 * s, x - 10 * s, y, '#4a4038', 3.4 * s);
      line(ctx, x + 10 * s, y - 6 * s, x + 10 * s, y, '#4a4038', 3.4 * s);
    };
    sheep(118, 414, 1, 1);
    sheep(158, 428, 0.78, -1);
    if (V('sheep', true, false)) sheep(206, 416, 0.9, 1);
    const cowX = 494;
    ellipse(ctx, cowX, 392, 34, 20, '#fdfaf2');
    ellipse(ctx, cowX - 14, 386, 13, 10, '#8a5a3b');
    if (V('cow-spot', true, false)) ellipse(ctx, cowX + 16, 398, 12, 9, '#8a5a3b');
    ellipse(ctx, cowX + 38, 384, 12, 10, '#fdfaf2');
    ellipse(ctx, cowX + 46, 392, 8, 6, '#f2b8c6');
    circle(ctx, cowX + 40, 380, 2, '#33261a');
    poly(ctx, [[cowX + 30, 374], [cowX + 24, 364], [cowX + 36, 370]], '#e8dcc0');
    circle(ctx, cowX + 6, 402, 7, '#f2b8c6');                    // udder
    for (const lx of [-24, -10, 16, 28]) line(ctx, cowX + lx, 406, cowX + lx, 424, '#e8e0d0', 5);
    line(ctx, cowX - 34, 384, cowX - 40, 408, '#8a5a3b', 3.4);  // tail
    circle(ctx, cowX - 40, 412, 4, '#5d4028');
    // brass bell
    rect(ctx, cowX + 30, 392, 9, 4, '#b3502e');
    circle(ctx, cowX + 34, 400, 4.6, '#f2b134');

    // signpost where the path forks
    line(ctx, 252, 430, 252, 384, '#6b4a2f', 5);
    const dir = V('sign', -1, 1);
    poly(ctx, [
      [252, 388], [252 + dir * 34, 388], [252 + dir * 44, 395],
      [252 + dir * 34, 402], [252, 402],
    ], '#a9744a');
    poly(ctx, [[252, 406], [252 - 28, 406], [252 - 36, 412], [252 - 28, 418], [252, 418]], '#8a5f3a');
    circle(ctx, 252, 382, 3.4, '#5d4028');

    // split-rail fence along the bottom right
    for (let i = 0; i < 5; i++) {
      const x = 452 + i * 34;
      if (i === 3 && V('fence', true, false)) continue;
      rect(ctx, x, 414, 6, 30, '#7a5c3e');
    }
    line(ctx, 448, 422, 596, 416, '#8a6844', 5);
    line(ctx, 448, 436, 596, 430, '#8a6844', 5);

    cat(ctx, 352, 442, 0.95, '#e8843c', true, '#2e4a2e');
    finishPostcard(ctx, rng);
  },
};
