// Local smoke checks for the scene engine: run `node tools/smoke.mjs`.
// Verifies level/difference counts, determinism, separation, that every
// mutation actually changes the right panel, and all 10 types occur.
import { LEVELS, LEVEL_DIFFS, TOTAL_DIFFS, THEMES, ZONES, buildScene } from '../game/src/scene.js';

let failures = 0;
const check = (name, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
  if (!cond) failures++;
};

check('24 levels, 8 themes', LEVELS.length === 24 && THEMES.length === 8);
check(`total differences = 264 (got ${TOTAL_DIFFS})`, TOTAL_DIFFS === 264);
check('diffs climb 5 -> 16', LEVEL_DIFFS[0] === 5 && LEVEL_DIFFS[23] === 16);

const types = new Set();
let minSep = Infinity;
let countsOk = true, deterministic = true, mutationsReal = true, inBounds = true, zonesOk = true;
for (let lvl = 0; lvl < 24; lvl++) {
  for (const seed of [1, 3, 7, 17, 42, 99, 1234, 20261216]) {
    const s = buildScene(seed, lvl);
    if (s.diffs.length !== LEVEL_DIFFS[lvl]) countsOk = false;
    if (JSON.stringify(s.diffs) !== JSON.stringify(buildScene(seed, lvl).diffs)) deterministic = false;
    for (const d of s.diffs) {
      types.add(d.type);
      if (d.x < 0 || d.x > 620 || d.y < 0 || d.y > 560) inBounds = false;
      const l = s.left[d.objectId], r = s.right[d.objectId];
      const changed = ['hidden', 'c', 'flip', 'x', 'y', 'count', 'text', 's', 'rot', 'pat', 'lit']
        .some(k => l[k] !== r[k]);
      if (!changed) mutationsReal = false;
    }
    for (let i = 0; i < s.diffs.length; i++)
      for (let j = i + 1; j < s.diffs.length; j++)
        minSep = Math.min(minSep, Math.hypot(s.diffs[i].x - s.diffs[j].x, s.diffs[i].y - s.diffs[j].y));
    // scene coherence: every object sits in its kind's zone band
    for (const o of s.left) {
      const row = Math.round((o.y - 66) / 88);
      const z = ZONES[o.kind] ?? [0, 5];
      if (row < z[0] || row > z[1]) zonesOk = false;
    }
    // untouched objects must be identical on both panels
    const mutated = new Set(s.diffs.map(d => d.objectId));
    s.left.forEach((l, i) => {
      if (!mutated.has(i) && JSON.stringify(l) !== JSON.stringify(s.right[i])) mutationsReal = false;
    });
  }
}
check('every level/seed builds the exact difference count', countsOk);
check('deterministic: same seed -> same scene (Daily fairness)', deterministic);
check('every mutation really changes its object; others identical', mutationsReal);
check('all differences inside the panel', inBounds);
check('every object inside its zone band (sky/water/ground)', zonesOk);
check(`all 10 mutation types occur (${[...types].sort().join(', ')})`, types.size === 10);
check(`min separation between differences >= 60px (got ${Math.round(minSep)})`, minSep >= 60);

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
