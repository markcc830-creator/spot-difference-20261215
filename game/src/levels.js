// The atlas: sixteen postcards across four scenes. Each revisit asks for
// more differences, drawn sneakier from the pool, against a tighter clock.
import { harborScene } from './scene-harbor.js';
import { alpineScene } from './scene-alpine.js';
import { marketScene } from './scene-market.js';
import { observatoryScene } from './scene-observatory.js';
import { drawDifferences } from './rng.js';

export const SCENES = [harborScene, alpineScene, marketScene, observatoryScene];

const CHAPTERS = [
  { title: 'First Light', diffs: 5, seconds: 150, hints: 3, sneaky: 0.05 },
  { title: 'Closer Look', diffs: 7, seconds: 165, hints: 3, sneaky: 0.35 },
  { title: 'Keen Eye', diffs: 9, seconds: 180, hints: 2, sneaky: 0.65 },
  { title: 'Twinlight Master', diffs: 11, seconds: 195, hints: 2, sneaky: 0.92 },
];

export const LEVELS = [];
CHAPTERS.forEach((chapter, ci) => {
  SCENES.forEach((scene, si) => {
    LEVELS.push({
      index: LEVELS.length,
      scene,
      chapter: chapter.title,
      name: `${scene.name} · ${chapter.title}`,
      diffCount: chapter.diffs,
      seconds: chapter.seconds,
      hints: chapter.hints,
      sneaky: chapter.sneaky,
      seed: `twinlight-${scene.id}-chapter${ci}-v1`,
      hearts: ci === 3 ? 4 : 5,
    });
  });
});

// The exact differences a level hides, in pool order for stable markers.
export function levelDifferences(level) {
  return drawDifferences(level.scene.diffs, level.diffCount, level.seed, level.sneaky);
}

// Star thresholds: finish at all for one, finish briskly for two,
// finish briskly with barely a mistake for three.
export function starsFor({ secondsLeft, secondsTotal, mistakes, hintsUsed }) {
  let stars = 1;
  if (secondsLeft >= secondsTotal * 0.28) stars = 2;
  if (secondsLeft >= secondsTotal * 0.42 && mistakes <= 1 && hintsUsed === 0) stars = 3;
  return stars;
}
