import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, MARKS, category, summarize } from '../src/scoring.js';

test('confidence levels and certainty-based marks', () => {
  assert.deepEqual(LEVELS, ['Guessing', 'Fairly sure', 'Certain']);
  assert.deepEqual(MARKS, { right: [1, 2, 3], wrong: [0, -2, -6] });
});

test('category splits right and wrong answers by confidence', () => {
  assert.equal(category(true, 0), 'lucky');
  assert.equal(category(true, 1), 'learned');
  assert.equal(category(true, 2), 'learned');
  assert.equal(category(false, 2), 'confident-mistake');
  assert.equal(category(false, 1), 'gap');
  assert.equal(category(false, 0), 'gap');
});

test('summarize gives plain score, certainty-based score and categories', () => {
  const s = summarize([
    { id: 'a', correct: true, level: 2 },
    { id: 'b', correct: true, level: 0 },
    { id: 'c', correct: false, level: 2 },
    { id: 'd', correct: false, level: 0 },
  ]);
  assert.equal(s.n, 4);
  assert.equal(s.plain, 0.5);
  assert.equal(s.cbm, -2);
  assert.equal(s.cbmPercent, (-2 / 12) * 100);
  assert.deepEqual(s.counts, { learned: 1, lucky: 1, 'confident-mistake': 1, gap: 1 });
  assert.deepEqual(s.confidentMistakes, ['c']);
});

test('calibration reports null for a confidence level with no answers', () => {
  const s = summarize([
    { id: 'a', correct: true, level: 2 },
    { id: 'b', correct: false, level: 2 },
    { id: 'c', correct: true, level: 0 },
  ]);
  assert.deepEqual(s.calibration, [
    { level: 0, n: 1, rightRate: 1 },
    { level: 1, n: 0, rightRate: null },
    { level: 2, n: 2, rightRate: 0.5 },
  ]);
});

test('summarize of no answers does not divide by zero', () => {
  const s = summarize([]);
  assert.equal(s.n, 0);
  assert.equal(s.plain, 0);
  assert.equal(s.cbmPercent, 0);
});
