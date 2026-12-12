import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseQuiz, quizToText, encodeQuiz, decodeQuiz } from '../src/format.js';

const TEXT = `# Forces

Q: A ball is thrown straight up. At the top, what is its acceleration?
- Zero
* 9.8 m/s² downward
- 9.8 m/s² upward
> Gravity never switches off, so the acceleration is g downward all the way.

Q: Which number is π closest to?
* 3.14
- 3.41
> π = 3.14159…`;

test('parseQuiz reads title, questions, options, answer and explanation', () => {
  const q = parseQuiz(TEXT);
  assert.equal(q.title, 'Forces');
  assert.equal(q.questions.length, 2);
  assert.deepEqual(q.questions[0].options, ['Zero', '9.8 m/s² downward', '9.8 m/s² upward']);
  assert.equal(q.questions[0].answer, 1);
  assert.match(q.questions[0].explain, /^Gravity never/);
  assert.equal(q.questions[1].answer, 0);
  assert.equal(q.questions[0].id, 'q1');
});

test('quizToText and parseQuiz round-trip', () => {
  const q = parseQuiz(TEXT);
  assert.deepEqual(parseQuiz(quizToText(q)), q);
});

test('encodeQuiz and decodeQuiz round-trip, including non-ASCII text', () => {
  const q = parseQuiz(TEXT.replace('Forces', 'बल और गति — Forces'));
  const s = encodeQuiz(q);
  assert.match(s, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeQuiz(s), q);
});

test('decodeQuiz returns null for a broken link', () => {
  assert.equal(decodeQuiz('garbage!!'), null);
  assert.equal(decodeQuiz(encodeQuiz(parseQuiz(TEXT)).slice(0, 20)), null);
  assert.equal(decodeQuiz(''), null);
});

test('a question without a correct option is reported by number', () => {
  const bad = TEXT.replace('* 3.14', '- 3.14');
  assert.throws(() => parseQuiz(bad), /Question 2/);
});

test('a question with two correct options is reported by number', () => {
  const bad = TEXT.replace('- Zero', '* Zero');
  assert.throws(() => parseQuiz(bad), /Question 1/);
});

test('a question with fewer than two options is reported', () => {
  assert.throws(() => parseQuiz('Q: Only one?\n* Yes'), /Question 1/);
});

test('an empty quiz is reported', () => {
  assert.throws(() => parseQuiz('# Title only'), /no questions/i);
});
