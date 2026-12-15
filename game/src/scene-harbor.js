// Postcard 1 — Gullhaven Harbor at dusk. The painter takes V(id, alt, base):
// when a difference is active in the twin, V returns the alt value, so one
// drawing routine produces both pictures and they differ nowhere else.
import {
  W, H, skyGradient, circle, ellipse, rect, roundRect, poly, line,
  cloud, ridge, flag, bird, cat, lamp, finishPostcard,
} from './paint-kit.js';

export const harborScene = {
  id: 'harbor',
  name: 'Gullhaven Harbor',
  place: 'Gullhaven · dusk',
  tagline: 'Fishing boats coming home under a tangerine sky.',
  diffs: [
    { id: 'beam', x: 452, y: 108, r: 44, label: 'the lighthouse beam' },
    { id: 'sail', x: 196, y: 238, r: 38, label: 'the big sail colour' },
    { id: 'stripes', x: 508, y: 196, r: 34, label: 'the lighthouse stripes' },
    { id: 'gull', x: 330, y: 74, r: 26, label: 'an extra gull' },
    { id: 'hull', x: 318, y: 330, r: 36, label: 'the fishing boat hull' },
    { id: 'flag', x: 438, y: 322, r: 28, label: 'the pier flag' },
    { id: 'cloud', x: 118, y: 66, r: 40, label: 'a missing cloud' },
    { id: 'window', x: 66, y: 296, r: 24, label: 'a cottage window light' },
    { id: 'buoy', x: 392, y: 382, r: 24, label: 'the channel buoy' },
    { id: 'lamp', x: 268, y: 386, r: 26, label: 'the pier lamp' },
    { id: 'pennant', x: 196, y: 168, r: 22, label: 'the mast pennant' },
    { id: 'barrel', x: 496, y: 414, r: 26, label: 'an extra barrel' },
    { id: 'dinghy', x: 96, y: 366, r: 30, label: 'the little dinghy' },
    { id: 'cat-tail', x: 138, y: 420, r: 24, label: "the harbour cat's tail" },
  ],
  paint(ctx, V, rng) {
    skyGradient(ctx, [[0, '#3d5a80'], [0.34, '#7d7fb8'], [0.58, '#e88ca0'], [0.76, '#f6b17a'], [1, '#f9d976']]);
    // low sun + halo, sinking behind the headland
    const sunGlow = ctx.createRadialGradient(150, 252, 6, 150, 252, 120);
    sunGlow.addColorStop(0, 'rgba(255,224,150,0.9)');
    sunGlow.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 120, 320, 200);
    circle(ctx, 150, 252, 34, '#ffe3a3');
    circle(ctx, 150, 252, 28, '#fff3cf');

    if (V('cloud', true, false) === false) cloud(ctx, 118, 66, 1.05, '#f7d9c4', '#d99a8c');
    cloud(ctx, 300, 52, 0.8, '#eec9d2', '#c58ba4');
    cloud(ctx, 452, 88, 0.62, '#f2cdb4', '#cf957f');
    cloud(ctx, 210, 118, 0.55, '#f6cfae', '#d69a7e');
    cloud(ctx, 540, 40, 0.7, '#e5bfd4', '#b98bb0');

    // gulls wheeling over the water
    bird(ctx, 262, 96, 1, '#2e3a4a', 2);
    bird(ctx, 292, 122, 0.8, '#2e3a4a', -2);
    bird(ctx, 398, 64, 0.9, '#2e3a4a', 1);
    bird(ctx, 430, 140, 0.7, '#3a4a5c', -1);
    bird(ctx, 96, 150, 0.75, '#3a4a5c', 2);
    if (V('gull', true, false)) bird(ctx, 330, 74, 1.15, '#22303f', 3);

    // far headland, then the sea
    ridge(ctx, 268, 16, '#5b5f8f', 1.2, 260);
    ridge(ctx, 288, 10, '#46507e', 3.4, 210);
    const sea = ctx.createLinearGradient(0, 292, 0, H);
    sea.addColorStop(0, '#e8907c');
    sea.addColorStop(0.25, '#7d7fb8');
    sea.addColorStop(1, '#2e4a6b');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 292, W, H - 292);
    // sun glitter path
    for (let i = 0; i < 46; i++) {
      const y = 298 + rng.float(0, 118);
      const spread = 14 + (y - 292) * 0.55;
      const x = 150 + rng.float(-spread, spread);
      line(ctx, x, y, x + rng.float(8, 30), y, `rgba(255,227,163,${rng.float(0.25, 0.75).toFixed(2)})`, 2.4);
    }
    // wave flecks everywhere else
    for (let i = 0; i < 70; i++) {
      const x = rng.float(6, W - 26);
      const y = rng.float(300, 432);
      line(ctx, x, y, x + rng.float(7, 20), y, `rgba(220,235,250,${rng.float(0.12, 0.4).toFixed(2)})`, 2);
    }

    // lighthouse on its rock, right side
    poly(ctx, [[452, 318], [486, 272], [540, 272], [576, 318], [560, 336], [470, 336]], '#4a4458');
    poly(ctx, [[486, 272], [540, 272], [556, 306], [472, 306]], '#5d5670');
    ellipse(ctx, 512, 338, 66, 9, 'rgba(255,255,255,0.20)');
    const stripe = V('stripes', '#2a9d8f', '#e4572e');
    for (let i = 0; i < 4; i++) {
      const yTop = 150 + i * 31;
      const wTop = 30 + i * 3.4;
      poly(ctx, [
        [512 - wTop / 2, yTop + 31], [512 - (wTop - 3.4) / 2, yTop],
        [512 + (wTop - 3.4) / 2, yTop], [512 + wTop / 2, yTop + 31],
      ], i % 2 ? '#f6ecd9' : stripe);
    }
    rect(ctx, 490, 138, 44, 13, '#2e3a4a');                       // gallery
    for (let i = 0; i < 7; i++) line(ctx, 494 + i * 6, 138, 494 + i * 6, 128, '#2e3a4a', 2);
    rect(ctx, 500, 112, 24, 18, '#ffd166');                      // lamp room
    rect(ctx, 500, 112, 24, 18, 'rgba(255,255,255,0.25)');
    poly(ctx, [[496, 112], [512, 94], [528, 112]], '#2e3a4a');   // cap
    circle(ctx, 512, 92, 3.4, '#f2b134');
    rect(ctx, 505, 238, 14, 24, '#2e3a4a');                      // door
    circle(ctx, 512, 196, 5.5, '#ffd166');                       // window
    if (V('beam', true, false)) {
      const beam = ctx.createLinearGradient(500, 120, 330, 84);
      beam.addColorStop(0, 'rgba(255,240,190,0.55)');
      beam.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = beam;
      poly(ctx, [[502, 114], [322, 62], [330, 116], [502, 128]], beam);
    }

    // harbour cottages on the left shore
    poly(ctx, [[0, 330], [0, 300], [58, 292], [150, 306], [168, 330]], '#3c4a63');
    const cottage = (x, y, w, h, wall, roof, litA, litB) => {
      rect(ctx, x, y - h, w, h, wall);
      poly(ctx, [[x - 4, y - h], [x + w / 2, y - h - w * 0.4], [x + w + 4, y - h]], roof);
      rect(ctx, x + w * 0.68, y - h - w * 0.34, 7, 16, '#7a5c4a');
      rect(ctx, x + w * 0.4, y - h * 0.46, w * 0.2, h * 0.46, '#4a3626');
      rect(ctx, x + w * 0.12, y - h * 0.72, w * 0.2, h * 0.26, litA ? '#ffd166' : '#33566b');
      rect(ctx, x + w * 0.68, y - h * 0.72, w * 0.2, h * 0.26, litB ? '#ffd166' : '#33566b');
    };
    cottage(18, 312, 52, 44, '#f2e3c9', '#b3502e', V('window', false, true), true);
    cottage(80, 318, 44, 38, '#e8cfae', '#7d4a5e', true, true);
    cottage(128, 324, 38, 32, '#dfe6ea', '#3d5a80', false, true);

    // the big sailboat, centre-left
    ellipse(ctx, 198, 322, 62, 8, 'rgba(20,30,50,0.28)');
    line(ctx, 196, 300, 196, 158, '#5d4028', 4);
    const sailColor = V('sail', '#2a9d8f', '#f6ecd9');
    poly(ctx, [[200, 166], [200, 296], [252, 296]], sailColor);
    poly(ctx, [[200, 166], [200, 296], [252, 296]], 'rgba(228,87,46,0.0)');
    line(ctx, 200, 210, 234, 296, 'rgba(90,60,30,0.35)', 2);
    line(ctx, 200, 252, 244, 296, 'rgba(90,60,30,0.35)', 2);
    poly(ctx, [[192, 180], [192, 296], [146, 296]], '#f2b134');
    line(ctx, 192, 232, 164, 296, 'rgba(90,60,30,0.35)', 2);
    if (V('pennant', true, false)) {
      poly(ctx, [[196, 158], [222, 164], [196, 172]], '#e4572e');
    }
    line(ctx, 196, 160, 140, 298, 'rgba(40,40,60,0.55)', 1.6);
    line(ctx, 196, 160, 258, 298, 'rgba(40,40,60,0.55)', 1.6);
    poly(ctx, [[138, 298], [262, 298], [240, 322], [160, 322]], '#8a4a2e');
    rect(ctx, 138, 298, 124, 7, '#a85f38');
    circle(ctx, 182, 311, 4.6, '#ffd166');
    circle(ctx, 206, 311, 4.6, '#ffd166');
    circle(ctx, 230, 311, 4.6, '#ffd166');

    // fishing boat with cabin and crates, centre-right
    ellipse(ctx, 330, 356, 58, 7, 'rgba(20,30,50,0.28)');
    const hull = V('hull', '#7d4a9e', '#2a7d8f');
    poly(ctx, [[278, 330], [384, 330], [364, 354], [296, 354]], hull);
    rect(ctx, 278, 330, 106, 6, '#f6ecd9');
    rect(ctx, 306, 302, 44, 28, '#f2e3c9');
    poly(ctx, [[302, 302], [354, 302], [346, 290], [310, 290]], '#b3502e');
    rect(ctx, 314, 308, 13, 12, '#33566b');
    rect(ctx, 332, 308, 13, 12, '#ffd166');
    line(ctx, 362, 330, 362, 282, '#5d4028', 3.4);
    line(ctx, 362, 284, 384, 330, 'rgba(40,40,60,0.5)', 1.5);
    circle(ctx, 362, 280, 4, '#ffd166');
    rect(ctx, 282, 314, 18, 16, '#c98f4e');
    line(ctx, 282, 314, 300, 330, '#8a5f30', 2);
    line(ctx, 300, 314, 282, 330, '#8a5f30', 2);

    // little dinghy, lower left
    if (V('dinghy', false, true)) {
      ellipse(ctx, 96, 378, 40, 6, 'rgba(20,30,50,0.25)');
      poly(ctx, [[62, 362], [132, 362], [118, 378], [76, 378]], '#e4572e');
      rect(ctx, 62, 362, 70, 5, '#f6ecd9');
      line(ctx, 96, 362, 84, 338, '#5d4028', 3);
      poly(ctx, [[84, 338], [84, 360], [104, 360]], '#f6ecd9');
    }

    // channel buoy bobbing
    ellipse(ctx, 392, 396, 20, 4.5, 'rgba(255,255,255,0.22)');
    const buoy = V('buoy', '#f2b134', '#e5484d');
    poly(ctx, [[380, 394], [386, 368], [398, 368], [404, 394]], buoy);
    rect(ctx, 383, 378, 18, 6, '#f6ecd9');
    line(ctx, 392, 368, 392, 356, '#2e3a4a', 3);
    circle(ctx, 392, 352, 4.4, '#ffd166');

    // foreground pier: planks, posts, lamp, flag, barrels, cat
    poly(ctx, [[0, 450], [0, 404], [600, 392], [600, 450]], '#6e4f33');
    poly(ctx, [[0, 404], [600, 392], [600, 402], [0, 414]], '#8a6844');
    for (let x = 18; x < W; x += 46) {
      line(ctx, x, 406 - x * 0.02, x - 8, 448, 'rgba(46,30,16,0.45)', 2.4);
    }
    for (const px of [44, 210, 392, 548]) {
      rect(ctx, px, 398 - px * 0.02, 11, 44, '#4f3822');
      ellipse(ctx, px + 5, 444, 15, 4, 'rgba(255,255,255,0.16)');
    }
    lamp(ctx, 254, 402, 0.92, V('lamp', false, true));
    flag(ctx, 438, 398, 1.25, V('flag', '#2a9d8f', '#e4572e'), 2);
    const barrel = (x, y, s) => {
      roundRect(ctx, x - 13 * s, y - 30 * s, 26 * s, 30 * s, 7 * s, '#9a6a3e');
      rect(ctx, x - 13 * s, y - 23 * s, 26 * s, 3.4 * s, '#5d4028');
      rect(ctx, x - 13 * s, y - 9 * s, 26 * s, 3.4 * s, '#5d4028');
      ellipse(ctx, x, y - 30 * s, 13 * s, 4 * s, '#b9834f');
    };
    barrel(472, 428, 1);
    barrel(524, 430, 0.92);
    if (V('barrel', true, false)) barrel(496, 432, 1.06);
    // fish crates with a star stencil
    rect(ctx, 322, 402, 42, 30, '#c98f4e');
    line(ctx, 322, 402, 364, 432, '#8a5f30', 2.4);
    line(ctx, 364, 402, 322, 432, '#8a5f30', 2.4);
    rect(ctx, 330, 380, 34, 24, '#d9a45e');
    line(ctx, 330, 380, 364, 404, '#8a5f30', 2.2);
    cat(ctx, 150, 436, 1.05, '#2e3440', V('cat-tail', false, true));
    // coiled rope + bucket
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3.4;
    for (const r of [13, 9, 5]) {
      ctx.beginPath();
      ctx.ellipse(216, 430, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    poly(ctx, [[566, 408], [590, 408], [586, 432], [570, 432]], '#7d8a94');
    rect(ctx, 566, 408, 24, 4, '#9fb0ba');

    finishPostcard(ctx, rng);
  },
};
