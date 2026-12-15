// Progress persistence: stars and best scores per postcard, plus settings.
// Stored under one localStorage key; every read is defensive so a corrupt
// or unavailable store simply starts a fresh atlas.

const KEY = 'twinlight-atlas-v1';

export function loadSave() {
  const fresh = { stars: {}, best: {}, unlocked: 1, sound: true, totalScore: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh;
    const data = JSON.parse(raw);
    return {
      stars: data.stars || {},
      best: data.best || {},
      unlocked: Math.max(1, data.unlocked || 1),
      sound: data.sound !== false,
      totalScore: data.totalScore || 0,
    };
  } catch {
    return fresh;
  }
}

export function storeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private mode / quota: the game still plays, it just forgets.
  }
}

export function recordWin(save, levelIndex, stars, score, levelCount) {
  save.stars[levelIndex] = Math.max(save.stars[levelIndex] || 0, stars);
  save.best[levelIndex] = Math.max(save.best[levelIndex] || 0, score);
  save.unlocked = Math.min(levelCount, Math.max(save.unlocked, levelIndex + 2));
  save.totalScore = Object.values(save.best).reduce((a, b) => a + b, 0);
  storeSave(save);
}

export function totalStars(save) {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}
