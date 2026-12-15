// Postcard 4 — Starfall Observatory, aurora over a pine ridge at midnight.
import {
  W, H, skyGradient, circle, ellipse, rect, roundRect, poly, line,
  ridge, pine, cat, lamp, finishPostcard,
} from './paint-kit.js';

export const observatoryScene = {
  id: 'observatory',
  name: 'Starfall Observatory',
  place: 'Starfall Ridge · midnight',
  tagline: 'Aurora ribbons, one telescope, and the whole Milky Way.',
  diffs: [
    { id: 'telescope', x: 336, y: 178, r: 40, label: 'the telescope tube' },
    { id: 'moon', x: 512, y: 78, r: 34, label: 'the moon phase' },
    { id: 'aurora', x: 262, y: 78, r: 46, label: 'the aurora colour' },
    { id: 'shooting-star', x: 404, y: 118, r: 32, label: 'a shooting star' },
    { id: 'owl', x: 98, y: 238, r: 28, label: 'the owl on the branch' },
    { id: 'campfire', x: 362, y: 402, r: 32, label: 'the campfire flames' },
    { id: 'saturn', x: 122, y: 88, r: 28, label: "the ringed planet's ring" },
    { id: 'cabin-window', x: 474, y: 332, r: 24, label: 'the cabin window light' },
    { id: 'dome-light', x: 252, y: 220, r: 28, label: 'the light in the dome slit' },
    { id: 'constellation', x: 302, y: 66, r: 26, label: 'a star in the constellation' },
    { id: 'lantern', x: 178, y: 408, r: 26, label: 'a path lantern' },
    { id: 'fox', x: 522, y: 418, r: 30, label: 'the fox in the snow' },
    { id: 'pine', x: 560, y: 318, r: 38, label: 'a missing pine tree' },
    { id: 'cat-tail', x: 452, y: 288, r: 24, label: "the roof cat's tail" },
  ],
  paint(ctx, V, rng) {
    skyGradient(ctx, [[0, '#0b1026'], [0.45, '#1b2450'], [0.78, '#2e3a6e'], [1, '#3d4a7d']]);

    // starfield: pinpricks plus a few four-point sparkles
    for (let i = 0; i < 190; i++) {
      const x = rng.float(2, W - 2);
      const y = rng.float(2, 300);
      circle(ctx, x, y, rng.float(0.7, 1.9), `rgba(255,255,255,${rng.float(0.35, 1).toFixed(2)})`);
    }
    const sparkle = (x, y, s, color = '#ffffff') => {
      poly(ctx, [[x, y - 8 * s], [x + 2 * s, y - 2 * s], [x + 8 * s, y], [x + 2 * s, y + 2 * s],
        [x, y + 8 * s], [x - 2 * s, y + 2 * s], [x - 8 * s, y], [x - 2 * s, y - 2 * s]], color);
      circle(ctx, x, y, 1.8 * s, color);
    };
    sparkle(70, 180, 1);
    sparkle(452, 170, 0.85);
    sparkle(556, 210, 1.1, '#ffe9a8');
    sparkle(210, 44, 0.8);
    // Milky Way band drifting diagonally
    for (let i = 0; i < 130; i++) {
      const t = rng.next();
      const x = 60 + t * 420 + rng.float(-26, 26);
      const y = 250 - t * 210 + rng.float(-20, 20);
      circle(ctx, x, y, rng.float(0.8, 2.6), `rgba(200,215,255,${rng.float(0.1, 0.5).toFixed(2)})`);
    }
    // a named constellation: the Kite (one star can go missing)
    const kite = [[268, 92], [302, 66], [336, 84], [318, 118], [288, 122]];
    ctx.strokeStyle = 'rgba(160,190,255,0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    kite.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    kite.forEach(([x, y], i) => {
      if (i === 1 && V('constellation', false, true) === false) return;
      sparkle(x, y, 0.95, '#cfe0ff');
    });

    // aurora ribbons
    const auroraA = V('aurora', 'rgba(190,120,255,', 'rgba(80,230,180,');
    const auroraB = V('aurora', 'rgba(255,120,200,', 'rgba(90,200,255,');
    const ribbon = (yBase, amp, color, alpha) => {
      ctx.fillStyle = `${color}${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, yBase + 46);
      for (let x = 0; x <= 430; x += 12) {
        ctx.lineTo(x, yBase + Math.sin(x / 74) * amp + x * 0.06);
      }
      for (let x = 430; x >= 0; x -= 12) {
        ctx.lineTo(x, yBase + 52 + Math.sin(x / 74 + 0.7) * amp + x * 0.06);
      }
      ctx.closePath();
      ctx.fill();
    };
    ribbon(38, 20, auroraA, 0.30);
    ribbon(66, 16, auroraB, 0.22);
    ribbon(16, 24, auroraA, 0.16);
    for (let i = 0; i < 40; i++) {
      const x = rng.float(0, 420);
      line(ctx, x, 52 + Math.sin(x / 74) * 18 + x * 0.06, x, 104 + Math.sin(x / 74) * 14 + x * 0.06,
        `${auroraA}0.10)`, 5);
    }

    // ringed planet, upper left
    circle(ctx, 122, 88, 17, '#e8c98a');
    ellipse(ctx, 122, 84, 17, 5, 'rgba(185,131,79,0.5)');
    ellipse(ctx, 122, 94, 17, 5, 'rgba(185,131,79,0.35)');
    if (V('saturn', false, true)) {
      ctx.strokeStyle = '#f2ddae';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.ellipse(122, 88, 34, 10, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(242,221,174,0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(122, 88, 41, 12.5, -0.32, 0, Math.PI * 2);
      ctx.stroke();
    }

    // moon: crescent, or full in the twin
    const moonGlow = ctx.createRadialGradient(512, 78, 4, 512, 78, 86);
    moonGlow.addColorStop(0, 'rgba(255,244,200,0.5)');
    moonGlow.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(420, 0, 180, 180);
    circle(ctx, 512, 78, 27, '#fdf3cf');
    circle(ctx, 502, 70, 5, 'rgba(200,180,140,0.5)');
    circle(ctx, 522, 90, 4, 'rgba(200,180,140,0.45)');
    circle(ctx, 514, 84, 3, 'rgba(200,180,140,0.4)');
    if (V('moon', false, true)) {
      circle(ctx, 526, 68, 24, '#141c3e');
      circle(ctx, 526, 68, 24, 'rgba(80,100,170,0.18)');
    }
    if (V('shooting-star', true, false)) {
      const grad = ctx.createLinearGradient(436, 96, 372, 140);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(436, 96);
      ctx.lineTo(372, 140);
      ctx.stroke();
      sparkle(438, 95, 1.15, '#ffffff');
    }

    // snowy ridge + pine forest silhouette
    ridge(ctx, 318, 18, '#232c52', 1.1, 300);
    for (let i = 0; i < 30; i++) {
      const x = rng.float(2, W - 2);
      pine(ctx, x, 330 + rng.float(-6, 14), rng.float(0.5, 0.85), '#141c38', '#1d2748');
    }
    const snow = ctx.createLinearGradient(0, 336, 0, H);
    snow.addColorStop(0, '#c9d6f2');
    snow.addColorStop(1, '#8fa5d4');
    ctx.fillStyle = snow;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) ctx.lineTo(x, 348 + Math.sin(x / 130) * 9);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 60; i++) {
      circle(ctx, rng.float(2, W - 2), rng.float(356, 446), rng.float(0.8, 1.8), 'rgba(255,255,255,0.8)');
    }

    // the observatory: stone drum, dome, slit, telescope
    ellipse(ctx, 252, 386, 104, 15, 'rgba(40,55,110,0.35)');
    rect(ctx, 182, 282, 140, 100, '#5d6b96');
    for (let r = 0; r < 5; r++) line(ctx, 182, 302 + r * 19, 322, 302 + r * 19, 'rgba(30,40,80,0.4)', 2);
    for (let i = 0; i < 6; i++) line(ctx, 204 + i * 22, 282, 204 + i * 22, 382, 'rgba(30,40,80,0.22)', 2);
    rect(ctx, 174, 272, 156, 13, '#46538a');
    ctx.fillStyle = '#7d90c4';
    ctx.beginPath();
    ctx.arc(252, 274, 76, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath();
    ctx.arc(228, 252, 52, Math.PI * 0.95, Math.PI * 1.55);
    ctx.lineTo(228, 274);
    ctx.closePath();
    ctx.fill();
    for (const a of [0.35, 0.7, 1.05, 1.4]) {
      ctx.strokeStyle = 'rgba(40,55,110,0.45)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(252, 274, 76, Math.PI + a, Math.PI + a + 0.02);
      ctx.lineTo(252, 274);
      ctx.stroke();
    }
    // dome slit with warm light spilling out
    poly(ctx, [[244, 274], [250, 202], [272, 202], [268, 274]], V('dome-light', '#2a3358', '#ffd166'));
    poly(ctx, [[250, 202], [272, 202], [268, 222], [248, 222]], 'rgba(255,255,255,0.25)');
    // telescope tube poking from the slit, aimed at the Kite
    const tube = V('telescope', '#e4572e', '#d9dee8');
    ctx.save();
    ctx.translate(262, 226);
    ctx.rotate(-0.62);
    roundRect(ctx, -14, -13, 118, 26, 9, tube);
    roundRect(ctx, 88, -16, 22, 32, 7, '#46538a');
    circle(ctx, 108, 0, 11, '#a8dcf0');
    circle(ctx, 108, 0, 6, '#2e4a6b');
    rect(ctx, 18, -13, 8, 26, '#46538a');
    rect(ctx, 56, -13, 8, 26, '#46538a');
    roundRect(ctx, -30, -6, 18, 12, 4, '#46538a');
    ctx.restore();
    circle(ctx, 262, 226, 10, '#33406e');
    // door + round windows
    poly(ctx, [[236, 382], [236, 338], [252, 328], [268, 338], [268, 382]], '#33406e');
    circle(ctx, 262, 360, 3, '#ffd166');
    circle(ctx, 206, 322, 10, '#ffd166');
    circle(ctx, 298, 322, 10, '#ffd166');
    line(ctx, 206, 312, 206, 332, '#46538a', 2.4);
    line(ctx, 288, 322, 308, 322, '#46538a', 2.4);

    // astronomer's cabin, right
    ellipse(ctx, 472, 388, 82, 12, 'rgba(40,55,110,0.32)');
    rect(ctx, 416, 314, 112, 68, '#6e4f33');
    for (let r = 0; r < 4; r++) line(ctx, 416, 330 + r * 16, 528, 330 + r * 16, 'rgba(40,24,10,0.45)', 2.2);
    poly(ctx, [[404, 316], [472, 268], [540, 316]], '#4a3626');
    poly(ctx, [[404, 316], [472, 268], [540, 316], [528, 316], [472, 278], [416, 316]], '#e8eefc');
    rect(ctx, 500, 278, 13, 26, '#7a5c4a');
    for (let i = 0; i < 4; i++) {
      circle(ctx, 507 + i * 4, 268 - i * 12, 5 + i * 2.2, `rgba(230,238,252,${0.65 - i * 0.13})`);
    }
    rect(ctx, 456, 340, 24, 42, '#4a3626');
    circle(ctx, 474, 362, 2.6, '#ffd166');
    const cabinWin = (x, lit) => {
      rect(ctx, x - 2, 330, 26, 26, '#f2e3c9');
      rect(ctx, x, 332, 22, 22, lit ? '#ffd166' : '#2a3a5e');
      line(ctx, x + 11, 332, x + 11, 354, '#f2e3c9', 2.2);
      line(ctx, x, 343, x + 22, 343, '#f2e3c9', 2.2);
    };
    cabinWin(428, true);
    cabinWin(494, V('cabin-window', false, true));
    cat(ctx, 466, 282, 0.82, '#141c30', V('cat-tail', false, true), '#ffd166');
    // firewood stack
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 4 - r; i++) {
        circle(ctx, 540 + i * 13 + r * 6, 378 - r * 11, 6, '#8a5f3a');
        circle(ctx, 540 + i * 13 + r * 6, 378 - r * 11, 2.6, '#d9b98a');
      }
    }

    // owl on a bare branch, left
    line(ctx, 30, 286, 128, 252, '#2a2118', 7);
    line(ctx, 84, 266, 112, 240, '#2a2118', 4);
    line(ctx, 52, 278, 40, 252, '#2a2118', 4);
    if (V('owl', false, true)) {
      ellipse(ctx, 98, 238, 15, 19, '#8a6844');
      ellipse(ctx, 98, 246, 10, 12, '#d9c2a0');
      circle(ctx, 98, 220, 13, '#9a7850');
      poly(ctx, [[87, 212], [85, 200], [95, 208]], '#8a6844');
      poly(ctx, [[109, 212], [111, 200], [101, 208]], '#8a6844');
      circle(ctx, 92, 219, 5.4, '#fdf3cf');
      circle(ctx, 104, 219, 5.4, '#fdf3cf');
      circle(ctx, 92, 219, 2.7, '#1c1408');
      circle(ctx, 104, 219, 2.7, '#1c1408');
      poly(ctx, [[95, 225], [101, 225], [98, 230]], '#e8843c');
      ellipse(ctx, 84, 240, 6, 13, '#7a5a38', 0.3);
      ellipse(ctx, 112, 240, 6, 13, '#7a5a38', -0.3);
      line(ctx, 92, 256, 92, 261, '#e8843c', 2.6);
      line(ctx, 104, 256, 104, 261, '#e8843c', 2.6);
    }

    // campfire with log seats and a kettle tripod
    ellipse(ctx, 362, 424, 52, 11, 'rgba(255,170,80,0.30)');
    for (const [lx, ly] of [[330, 418], [394, 418], [362, 432]]) {
      roundRect(ctx, lx - 20, ly - 6, 40, 11, 5, '#6e4f33');
      circle(ctx, lx - 20, ly, 5.4, '#d9b98a');
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ellipse(ctx, 362 + Math.cos(a) * 24, 414 + Math.sin(a) * 7, 7, 5, '#7d8a9e');
    }
    line(ctx, 346, 418, 378, 406, '#4a3626', 6);
    line(ctx, 378, 418, 346, 406, '#5d4028', 6);
    const flame = V('campfire', '#7ec8e3', '#f2852e');
    const flameCore = V('campfire', '#cfeef7', '#ffd94d');
    poly(ctx, [[362, 356], [380, 398], [372, 414], [352, 414], [344, 398]], flame);
    poly(ctx, [[362, 376], [374, 400], [368, 414], [356, 414], [350, 400]], flameCore);
    for (let i = 0; i < 10; i++) {
      circle(ctx, 362 + rng.float(-16, 16), rng.float(348, 396), rng.float(1.2, 2.4), 'rgba(255,200,110,0.9)');
    }
    line(ctx, 338, 420, 362, 366, '#3a3f4a', 3);
    line(ctx, 386, 420, 362, 366, '#3a3f4a', 3);
    ellipse(ctx, 362, 384, 11, 9, '#2e3440');
    rect(ctx, 356, 372, 12, 5, '#2e3440');

    // lantern path from the observatory door
    lamp(ctx, 178, 436, 0.78, V('lantern', false, true), '#2e3440');
    lamp(ctx, 286, 442, 0.7, true, '#2e3440');
    for (let i = 0; i < 6; i++) {
      ellipse(ctx, 240 + i * 9, 392 + i * 9, 11, 4.4, 'rgba(120,140,190,0.55)');
    }
    // framing pines
    pine(ctx, 36, 410, 1.7, '#16203e', '#22305a');
    pine(ctx, 84, 432, 1.25, '#1a2748', '#2a3a66');
    if (V('pine', false, true)) pine(ctx, 560, 396, 1.6, '#16203e', '#22305a');
    pine(ctx, 592, 428, 1.2, '#1a2748', '#2a3a66');
    // snow caps on the near pines
    poly(ctx, [[24, 356], [36, 338], [48, 356]], 'rgba(232,238,252,0.85)');
    if (V('pine', false, true)) poly(ctx, [[548, 342], [560, 324], [572, 342]], 'rgba(232,238,252,0.85)');

    // fox trotting through the snow
    if (V('fox', false, true)) {
      const fx = 522;
      const fy = 424;
      ellipse(ctx, fx, fy - 14, 26, 13, '#e8843c');
      ellipse(ctx, fx + 4, fy - 8, 20, 8, '#f2a65e');
      poly(ctx, [[fx + 22, fy - 24], [fx + 44, fy - 16], [fx + 24, fy - 8]], '#e8843c');
      poly(ctx, [[fx + 24, fy - 26], [fx + 26, fy - 38], [fx + 34, fy - 27]], '#d96f28');
      poly(ctx, [[fx + 34, fy - 27], [fx + 40, fy - 37], [fx + 42, fy - 24]], '#d96f28');
      circle(ctx, fx + 34, fy - 20, 2.2, '#1c1408');
      circle(ctx, fx + 44, fy - 16, 2.6, '#1c1408');
      ctx.strokeStyle = '#e8843c';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx - 24, fy - 18);
      ctx.quadraticCurveTo(fx - 46, fy - 26, fx - 50, fy - 8);
      ctx.stroke();
      circle(ctx, fx - 50, fy - 8, 7.5, '#fdf6e3');
      for (const lx of [-16, -6, 12, 20]) line(ctx, fx + lx, fy - 6, fx + lx, fy + 8, '#8a4a20', 4.6);
    }
    finishPostcard(ctx, rng, 'rgba(10,16,40,');
  },
};
