// Postcard 3 — Saffron Market, a desert oasis bazaar at golden hour.
import {
  W, H, skyGradient, circle, ellipse, rect, roundRect, poly, line,
  cloud, ridge, flag, bird, cat, lamp, bunting, finishPostcard,
} from './paint-kit.js';

export const marketScene = {
  id: 'market',
  name: 'Saffron Market',
  place: 'Saffron Oasis · golden hour',
  tagline: 'Spice pyramids, brass lanterns and a very patient camel.',
  diffs: [
    { id: 'awning', x: 132, y: 252, r: 42, label: 'the spice-stall awning' },
    { id: 'saddle', x: 472, y: 318, r: 34, label: "the camel's saddle blanket" },
    { id: 'arch-flag', x: 316, y: 104, r: 26, label: 'the gate banner' },
    { id: 'rug', x: 298, y: 424, r: 38, label: 'the big rug colour' },
    { id: 'fruit', x: 132, y: 338, r: 28, label: 'the fruit pile' },
    { id: 'fountain', x: 300, y: 338, r: 30, label: 'the fountain jet' },
    { id: 'dates', x: 90, y: 156, r: 30, label: 'the dates on the palm' },
    { id: 'lantern', x: 216, y: 296, r: 26, label: 'a hanging lantern' },
    { id: 'pot', x: 360, y: 406, r: 26, label: 'a missing clay pot' },
    { id: 'sign', x: 470, y: 244, r: 26, label: 'the brass stall sign' },
    { id: 'tower-window', x: 300, y: 196, r: 24, label: 'the gate tower window' },
    { id: 'bird', x: 424, y: 72, r: 24, label: 'an extra swift' },
    { id: 'cactus-flower', x: 550, y: 376, r: 24, label: 'the cactus flower' },
    { id: 'cat-tail', x: 408, y: 430, r: 24, label: "the bazaar cat's tail" },
  ],
  paint(ctx, V, rng) {
    skyGradient(ctx, [[0, '#f7c873'], [0.4, '#f9d976'], [0.72, '#fde9bb'], [1, '#fdf3d8']]);
    const glow = ctx.createRadialGradient(512, 66, 4, 512, 66, 130);
    glow.addColorStop(0, 'rgba(255,240,190,0.95)');
    glow.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 0, 220, 210);
    circle(ctx, 512, 66, 30, '#fff0be');
    circle(ctx, 512, 66, 23, '#fff8dd');
    cloud(ctx, 130, 62, 0.8, '#fff6e0', '#f2cf9e');
    cloud(ctx, 330, 44, 0.6, '#fff6e0', '#f2cf9e');
    bird(ctx, 210, 96, 0.85, '#8a5a3b', 2);
    bird(ctx, 250, 122, 0.7, '#8a5a3b', -2);
    if (V('bird', true, false)) bird(ctx, 424, 72, 1.05, '#6b4026', 3);

    // layered dunes with wind-rippled crests
    ridge(ctx, 238, 26, '#eebd7e', 0.4, 330);
    ridge(ctx, 272, 20, '#e5a95e', 2.6, 280);
    for (let i = 0; i < 26; i++) {
      const x = rng.float(0, W - 60);
      const y = rng.float(252, 318);
      ctx.strokeStyle = `rgba(160,100,40,${rng.float(0.18, 0.4).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 30, y - 5, x + 58, y);
      ctx.stroke();
    }

    // sandstone gate with twin towers, centre back
    const stone = '#d9a45e';
    const stoneDark = '#b9834f';
    rect(ctx, 238, 176, 124, 128, stone);
    rect(ctx, 226, 140, 34, 164, stone);
    rect(ctx, 340, 140, 34, 164, stone);
    for (const tx of [226, 340]) {
      for (let i = 0; i < 4; i++) rect(ctx, tx + 2 + i * 8.4, 128, 6, 14, stoneDark);
      poly(ctx, [[tx - 3, 140], [tx + 17, 112], [tx + 37, 140]], '#2a7d8f');
      circle(ctx, tx + 17, 108, 3.6, '#f2b134');
    }
    for (let r = 0; r < 6; r++) {
      line(ctx, 238, 196 + r * 19, 362, 196 + r * 19, 'rgba(140,90,40,0.35)', 1.8);
    }
    // great arch opening onto blue shade
    ctx.fillStyle = '#5e7d8c';
    ctx.beginPath();
    ctx.moveTo(272, 304);
    ctx.lineTo(272, 232);
    ctx.quadraticCurveTo(300, 196, 328, 232);
    ctx.lineTo(328, 304);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 5;
    ctx.stroke();
    circle(ctx, 300, 196, 13, V('tower-window', '#33566b', '#ffd166'));
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(300, 196, 13, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, 300, 183, 300, 209, stoneDark, 2.4);
    line(ctx, 287, 196, 313, 196, stoneDark, 2.4);
    flag(ctx, 300, 140, 1.05, V('arch-flag', '#2a9d8f', '#e4572e'), 2);
    // pennant strings from the towers
    bunting(ctx, 243, 150, 150, 208, 26, ['#e4572e', '#f2b134', '#2a9d8f', '#e5484d']);
    bunting(ctx, 357, 150, 452, 208, 26, ['#2a9d8f', '#e5484d', '#f2b134', '#e4572e']);

    // date palms leaning over the square
    const palm = (x, y, s, lean, withDates) => {
      ctx.strokeStyle = '#8a5f3a';
      ctx.lineWidth = 9 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + lean * 12 * s, y - 70 * s, x + lean * 34 * s, y - 128 * s);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        line(ctx, x + lean * i * 4 * s, y - (14 + i * 19) * s,
          x + lean * i * 4 * s + 8 * s, y - (20 + i * 19) * s, 'rgba(90,60,30,0.5)', 2.4 * s);
      }
      const tx = x + lean * 34 * s;
      const ty = y - 128 * s;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        ctx.strokeStyle = i % 2 ? '#3f8a4e' : '#2e7040';
        ctx.lineWidth = 5 * s;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(
          tx + Math.cos(a) * 44 * s, ty + Math.sin(a) * 22 * s - 16 * s,
          tx + Math.cos(a) * 66 * s, ty + Math.sin(a) * 30 * s + 14 * s,
        );
        ctx.stroke();
      }
      circle(ctx, tx, ty + 4 * s, 7 * s, '#6b4a2f');
      if (withDates) {
        for (const [dx, dy] of [[-12, 12], [-6, 20], [2, 16], [-14, 22], [-2, 26]]) {
          circle(ctx, tx + dx * s, ty + dy * s, 4.2 * s, '#e8843c');
        }
      }
    };
    palm(64, 330, 1.12, 1, V('dates', false, true));
    palm(548, 322, 1.0, -1, true);
    palm(196, 318, 0.72, -1, true);

    // market ground: packed sand with a patterned plaza ring
    const ground = ctx.createLinearGradient(0, 304, 0, H);
    ground.addColorStop(0, '#f2cf96');
    ground.addColorStop(1, '#e0aa62');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 304, W, H - 304);
    ellipse(ctx, 300, 398, 238, 44, 'rgba(185,131,79,0.35)');
    ellipse(ctx, 300, 398, 196, 34, 'rgba(253,243,216,0.35)');

    // spice stall, left: striped awning, pyramids of colour
    const stall = (x, y, w, awningA, awningB, goods) => {
      rect(ctx, x, y, w, 58, '#a9744a');
      rect(ctx, x - 4, y - 6, w + 8, 10, '#8a5f3a');
      line(ctx, x + 6, y, x + 6, y - 62, '#6b4a2f', 5);
      line(ctx, x + w - 6, y, x + w - 6, y - 62, '#6b4a2f', 5);
      for (let i = 0; i < 7; i++) {
        const sx = x - 12 + i * ((w + 24) / 7);
        poly(ctx, [
          [sx, y - 62], [sx + (w + 24) / 7, y - 62],
          [sx + (w + 24) / 7 - 4, y - 30], [sx + 4, y - 30],
        ], i % 2 ? awningB : awningA);
        circle(ctx, sx + (w + 24) / 14, y - 29, 5, i % 2 ? awningB : awningA);
      }
      goods(x, y);
    };
    const awning = V('awning', '#2a7d8f', '#e4572e');
    stall(66, 318, 132, awning, '#fdf3d8', (x, y) => {
      const spices = ['#e4572e', '#f2b134', '#b3502e', '#7d9e3c'];
      spices.forEach((c, i) => {
        const px = x + 22 + i * 30;
        poly(ctx, [[px - 14, y - 4], [px, y - 30], [px + 14, y - 4]], c);
        ellipse(ctx, px, y - 3, 15, 4.4, '#8a5f3a');
      });
      rect(ctx, x + 8, y + 16, 116, 30, '#8a5f3a');
      for (let i = 0; i < 5; i++) {
        const jarX = x + 24 + i * 24;
        roundRect(ctx, jarX - 8, y + 20, 16, 22, 5, ['#2a9d8f', '#e5484d', '#f2b134', '#7d4a9e', '#2a7d8f'][i]);
        rect(ctx, jarX - 5, y + 16, 10, 6, '#5d4028');
      }
    });
    // fruit crates in front of the spice stall
    rect(ctx, 92, 384, 84, 30, '#b9834f');
    line(ctx, 92, 384, 176, 414, '#8a5f30', 2.4);
    line(ctx, 176, 384, 92, 414, '#8a5f30', 2.4);
    const fruit = V('fruit', '#f7d94d', '#f2852e');
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 5 - r; i++) {
        circle(ctx, 108 + i * 15 + r * 7.5, 380 - r * 12, 8, fruit);
        circle(ctx, 105 + i * 15 + r * 7.5, 377 - r * 12, 2.6, 'rgba(255,255,255,0.55)');
      }
    }
    ellipse(ctx, 134, 352, 7, 3.4, '#3f8a4e', -0.5);

    // brass & lantern stall, right
    stall(404, 318, 132, '#7d4a9e', '#fdf3d8', (x, y) => {
      for (let i = 0; i < 4; i++) {
        const px = x + 24 + i * 30;
        ellipse(ctx, px, y - 12, 13, 10, '#d9a45e');
        rect(ctx, px - 4, y - 30, 8, 12, '#b9834f');
        circle(ctx, px, y - 32, 3.4, '#8a5f30');
      }
      rect(ctx, x + 8, y + 16, 116, 30, '#8a5f3a');
      for (let i = 0; i < 5; i++) {
        const px = x + 24 + i * 24;
        roundRect(ctx, px - 7, y + 20, 14, 20, 4, '#c98f4e');
        circle(ctx, px, y + 30, 3, '#7a4a20');
      }
    });
    // hanging brass sign over the right stall
    line(ctx, 470, 244, 470, 232, '#5d4028', 2.6);
    circle(ctx, 470, 256, 14, V('sign', '#2a9d8f', '#f2b134'));
    ctx.strokeStyle = '#8a5f30';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(470, 256, 14, 0, Math.PI * 2);
    ctx.stroke();
    poly(ctx, [[470, 247], [474, 254], [481, 254], [476, 259], [478, 266], [470, 262], [462, 266], [464, 259], [459, 254], [466, 254]], '#fff6e3');
    // lanterns strung between the stalls
    const lantern = (x, y, lit, color) => {
      line(ctx, x, y - 26, x, y - 12, '#5d4028', 2);
      if (lit) {
        const g = ctx.createRadialGradient(x, y, 1, x, y, 30);
        g.addColorStop(0, 'rgba(255,209,102,0.8)');
        g.addColorStop(1, 'rgba(255,209,102,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.fill();
      }
      poly(ctx, [[x - 9, y - 12], [x + 9, y - 12], [x + 6, y + 12], [x - 6, y + 12]], lit ? color : '#8a7a68');
      rect(ctx, x - 10, y - 15, 20, 4, '#5d4028');
      rect(ctx, x - 7, y + 12, 14, 4, '#5d4028');
      circle(ctx, x, y, 3.6, lit ? '#fff3cf' : '#5b6b73');
    };
    ctx.strokeStyle = 'rgba(93,64,40,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(198, 268);
    ctx.quadraticCurveTo(300, 300, 404, 268);
    ctx.stroke();
    lantern(216, 296, V('lantern', false, true), '#e5484d');
    lantern(262, 308, true, '#f2b134');
    lantern(312, 312, true, '#2a9d8f');
    lantern(362, 304, true, '#e8843c');

    // central fountain
    ellipse(ctx, 300, 372, 56, 15, '#2a7d8f');
    ellipse(ctx, 300, 368, 56, 15, '#7ec8e3');
    ellipse(ctx, 300, 368, 44, 11, '#a8dcf0');
    rect(ctx, 293, 338, 14, 28, '#b9834f');
    ellipse(ctx, 300, 338, 20, 6, '#d9a45e');
    if (V('fountain', false, true)) {
      ctx.strokeStyle = 'rgba(190,235,250,0.9)';
      ctx.lineWidth = 3;
      for (const dx of [-26, -13, 0, 13, 26]) {
        ctx.beginPath();
        ctx.moveTo(300, 334);
        ctx.quadraticCurveTo(300 + dx * 0.7, 306, 300 + dx * 1.5, 362);
        ctx.stroke();
      }
      for (let i = 0; i < 12; i++) {
        circle(ctx, 300 + rng.float(-38, 38), rng.float(322, 360), rng.float(1.4, 2.6), 'rgba(255,255,255,0.85)');
      }
    }
    circle(ctx, 300, 332, 5, '#f2b134');

    // the camel, resting right of the fountain
    const cx = 472;
    const cy = 384;
    ellipse(ctx, cx, cy + 26, 62, 9, 'rgba(140,90,40,0.35)');
    ellipse(ctx, cx, cy - 26, 46, 27, '#d9a45e');                       // body
    ellipse(ctx, cx - 8, cy - 52, 24, 19, '#d9a45e');                   // hump
    const saddle = V('saddle', '#2a9d8f', '#e5484d');
    roundRect(ctx, cx - 34, cy - 66, 52, 34, 7, saddle);
    rect(ctx, cx - 34, cy - 44, 52, 6, '#f2b134');
    for (let i = 0; i < 5; i++) line(ctx, cx - 28 + i * 12, cy - 32, cx - 28 + i * 12, cy - 24, '#f2b134', 2.6);
    poly(ctx, [[cx - 8, cy - 62], [cx - 2, cy - 54], [cx - 14, cy - 54]], '#fdf3d8');
    // long neck + head
    ctx.strokeStyle = '#d9a45e';
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 38, cy - 34);
    ctx.quadraticCurveTo(cx + 58, cy - 66, cx + 52, cy - 92);
    ctx.stroke();
    ellipse(ctx, cx + 58, cy - 96, 15, 9, '#d9a45e', 0.35);
    ellipse(ctx, cx + 70, cy - 90, 8, 6, '#c98f4e', 0.35);
    circle(ctx, cx + 54, cy - 100, 2.6, '#33261a');
    poly(ctx, [[cx + 44, cy - 104], [cx + 40, cy - 114], [cx + 50, cy - 106]], '#c98f4e');
    line(ctx, cx + 66, cy - 84, cx + 40, cy - 58, '#b3502e', 3);        // halter rope
    circle(ctx, cx + 52, cy - 72, 4.4, '#f2b134');                      // bell
    // folded legs
    ellipse(ctx, cx - 28, cy + 8, 24, 10, '#c98f4e');
    ellipse(ctx, cx + 26, cy + 10, 24, 10, '#c98f4e');
    line(ctx, cx - 44, cy - 30, cx - 56, cy + 2, '#c98f4e', 6);         // tail
    circle(ctx, cx - 57, cy + 6, 5, '#8a5f3a');

    // big patterned rug in the foreground
    const rug = V('rug', '#2a7d8f', '#b3502e');
    poly(ctx, [[212, 404], [388, 404], [412, 446], [188, 446]], rug);
    poly(ctx, [[226, 410], [374, 410], [392, 440], [208, 440]], '#fdf3d8');
    poly(ctx, [[240, 415], [360, 415], [372, 436], [228, 436]], rug);
    for (let i = 0; i < 5; i++) {
      const dx = 262 + i * 19;
      poly(ctx, [[dx, 418], [dx + 8, 426], [dx, 434], [dx - 8, 426]], '#f2b134');
    }
    // clay pots, one of which can vanish
    const pot = (x, y, s, color) => {
      ellipse(ctx, x, y - 14 * s, 13 * s, 15 * s, color);
      rect(ctx, x - 6 * s, y - 32 * s, 12 * s, 8 * s, color);
      ellipse(ctx, x, y - 32 * s, 8 * s, 3 * s, '#5d4028');
      ctx.strokeStyle = 'rgba(255,246,227,0.8)';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(x - 12 * s, y - 16 * s);
      ctx.quadraticCurveTo(x, y - 10 * s, x + 12 * s, y - 16 * s);
      ctx.stroke();
    };
    pot(330, 440, 0.95, '#b3502e');
    if (V('pot', false, true)) pot(360, 442, 1.12, '#2a7d8f');
    pot(392, 438, 0.8, '#e8843c');
    pot(52, 436, 1.0, '#7d4a9e');
    pot(86, 442, 0.78, '#b3502e');

    // flowering cactus at the edge
    const cactus = (x, y, s, flower) => {
      roundRect(ctx, x - 9 * s, y - 62 * s, 18 * s, 62 * s, 9 * s, '#3f8a4e');
      roundRect(ctx, x - 26 * s, y - 44 * s, 12 * s, 26 * s, 6 * s, '#3f8a4e');
      rect(ctx, x - 26 * s, y - 26 * s, 18 * s, 9 * s, '#3f8a4e');
      roundRect(ctx, x + 15 * s, y - 52 * s, 12 * s, 30 * s, 6 * s, '#357a44');
      rect(ctx, x + 6 * s, y - 30 * s, 18 * s, 9 * s, '#357a44');
      for (let i = 0; i < 8; i++) circle(ctx, x + rng.float(-6, 6) * s, y - rng.float(8, 56) * s, 1.5 * s, '#fdf3d8');
      if (flower) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ellipse(ctx, x + Math.cos(a) * 6 * s, y - 66 * s + Math.sin(a) * 5 * s, 5 * s, 3.4 * s, '#e5484d', a);
        }
        circle(ctx, x, y - 66 * s, 3.4 * s, '#f2b134');
      }
    };
    cactus(550, 442, 1, V('cactus-flower', false, true));
    cactus(24, 448, 0.72, true);
    lamp(ctx, 160, 440, 0.8, true, '#5d4a38');
    cat(ctx, 424, 444, 0.95, '#4a4038', V('cat-tail', false, true));
    finishPostcard(ctx, rng);
  },
};
