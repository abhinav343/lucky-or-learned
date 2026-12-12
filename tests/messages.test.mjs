import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calibrationNote, headline, duration } from '../src/messages.js';
import { summarize } from '../src/scoring.js';

const answers = (spec) => spec.flatMap(([correct, level, n]) => Array.from({ length: n }, (_, i) => ({ id: `${level}${correct}${i}`, correct, level })));

test('all wrong at "Fairly sure" is called overconfident, not praised', () => {
  const note = calibrationNote(summarize(answers([[false, 1, 12]])));
  assert.match(note, /Fairly sure/);
  assert.doesNotMatch(note, /real skill/);
});

test('praise only when every level used is inside its band', () => {
  const good = summarize(answers([[true, 2, 9], [true, 1, 2], [false, 1, 1], [true, 0, 1], [false, 0, 2]]));
  assert.match(calibrationNote(good), /real skill/);
});

test('one lucky guess at "Guessing" is not enough to praise or to call underconfident', () => {
  const note = calibrationNote(summarize(answers([[true, 0, 1], [true, 2, 5]])));
  assert.doesNotMatch(note, /real skill|know more than you think/);
});

test('"Certain" right less than 4 in 5 is called overconfident', () => {
  assert.match(calibrationNote(summarize(answers([[true, 2, 7], [false, 2, 3]]))), /Certain.*70%/);
});

test('headline uses correct grammar for one lucky answer', () => {
  const h = headline(summarize(answers([[true, 0, 1], [true, 2, 3]])));
  assert.match(h, /1 of your right answers was a guess/);
});

test('headline for several lucky answers', () => {
  assert.match(headline(summarize(answers([[true, 0, 3]]))), /3 of your right answers were guesses/);
});

test('duration pluralises by minutes, not questions', () => {
  assert.equal(duration(3), '3 questions · about 2 minutes');
  assert.equal(duration(1), '1 question · about 1 minute');
  assert.equal(duration(12), '12 questions · about 6 minutes');
});

test('headline does not praise a student whose wrong answers were all honest gaps', () => {
  const h = headline(summarize(answers([[false, 1, 12]])));
  assert.doesNotMatch(h, /know what you know/);
  assert.match(h, /12 honest gaps/);
});

test('headline praises only when every answer was learned', () => {
  assert.match(headline(summarize(answers([[true, 2, 12]]))), /know what you know/);
});
