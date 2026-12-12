import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32, simulateStudent } from '../src/simulate.js';
import { summarize } from '../src/scoring.js';
import { PHYSICS } from '../src/questions.js';

const ids = PHYSICS.questions.map(q => q.id);

test('mulberry32 is repeatable for a seed', () => {
  const a = mulberry32(7), b = mulberry32(7);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('a student who knows everything scores full marks and high understanding', () => {
  const r = simulateStudent({ known: new Set(ids), misconceptions: new Set(), overconfidence: 0, rng: mulberry32(1) }, PHYSICS);
  const s = summarize(r);
  assert.equal(s.plain, 1);
  assert.ok(s.cbmPercent >= 80, `cbmPercent ${s.cbmPercent}`);
});

test('every planted misconception shows up as a confident mistake', () => {
  const r = simulateStudent({ known: new Set(), misconceptions: new Set(ids), overconfidence: 0, rng: mulberry32(2) }, PHYSICS);
  assert.deepEqual(summarize(r).confidentMistakes, ids);
});

test('a guesser with no overconfidence answers everything at "Guessing"', () => {
  const r = simulateStudent({ known: new Set(), misconceptions: new Set(), overconfidence: 0, rng: mulberry32(3) }, PHYSICS);
  assert.ok(r.every(a => a.level === 0));
  assert.equal(r.length, 12);
});

test('overconfident guesses can be rated "Certain"', () => {
  const r = simulateStudent({ known: new Set(), misconceptions: new Set(), overconfidence: 1, rng: mulberry32(4) }, PHYSICS);
  assert.ok(r.some(a => a.level === 2));
  assert.ok(r.some(a => a.level === 1));
  assert.ok(r.every(a => a.level > 0));
});

test('misconceptions held with low certainty are rated "Fairly sure"', () => {
  const r = simulateStudent({ known: new Set(), misconceptions: new Set(ids), overconfidence: 0, misconceptionCertainty: 0, rng: mulberry32(5) }, PHYSICS);
  assert.ok(r.every(a => a.level === 1 && !a.correct));
});
