// The campaign: four hand-painted scenes, 8 to 10 lies each, rising time
// pressure. Order is the difficulty curve — market first, aurora last.
import { marketScene } from './scene-market.js';
import { observatoryScene } from './scene-observatory.js';
import { reefScene } from './scene-reef.js';
import { stationScene } from './scene-station.js';

export const SCENES = [marketScene, observatoryScene, reefScene, stationScene];

export const MODES = {
  campaign: { id: 'campaign', name: 'CAMPAIGN', blurb: 'Four scenes, timer on, stars to earn' },
  zen: { id: 'zen', name: 'ZEN', blurb: 'No timer, no penalties, just looking' },
  blitz: { id: 'blitz', name: 'BLITZ 90', blurb: '90 seconds per scene, double score' },
};

export function sceneTime(scene, mode) {
  if (mode === 'zen') return Infinity;
  if (mode === 'blitz') return 90;
  return scene.time;
}

export function starRating(found, total, mistakes, timeLeft, timeTotal) {
  if (found < total) return 0;
  let stars = 1;
  if (mistakes <= 3) stars++;
  if (mistakes <= 1 && timeTotal !== Infinity && timeLeft > timeTotal * 0.25) stars++;
  if (timeTotal === Infinity && mistakes === 0) stars = 3;
  return Math.min(3, stars);
}
