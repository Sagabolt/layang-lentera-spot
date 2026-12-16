// Local smoke checks for the scene engine: run `node tools/smoke.mjs`.
// Verifies level/difference counts, determinism, separation, that every
// mutation actually changes the right panel, and all 10 types occur.
import { LEVELS, LEVEL_DIFFS, TOTAL_DIFFS, THEMES, buildScene } from '../game/src/scene.js';

let failures = 0;
const check = (name, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
  if (!cond) failures++;
};

check('15 levels, 5 themes', LEVELS.length === 15 && THEMES.length === 5);
check(`total differences = 147 (got ${TOTAL_DIFFS})`, TOTAL_DIFFS === 147);
check('diffs climb 5 -> 14', LEVEL_DIFFS[0] === 5 && LEVEL_DIFFS[14] === 14);

const types = new Set();
let minSep = Infinity;
let countsOk = true, deterministic = true, mutationsReal = true, inBounds = true;
for (let lvl = 0; lvl < 15; lvl++) {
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
check(`all 10 mutation types occur (${[...types].sort().join(', ')})`, types.size === 10);
check(`min separation between differences >= 60px (got ${Math.round(minSep)})`, minSep >= 60);

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
