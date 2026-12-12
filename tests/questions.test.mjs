import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHYSICS } from '../src/questions.js';
import { parseQuiz, quizToText } from '../src/format.js';

test('the physics set has 12 well-formed questions', () => {
  assert.equal(PHYSICS.questions.length, 12);
  for (const q of PHYSICS.questions) {
    assert.ok(q.options.length >= 3, q.id);
    assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id);
    assert.ok(q.explain.length > 40, q.id);
    assert.ok(q.misconception >= 0 && q.misconception < q.options.length && q.misconception !== q.answer, q.id);
  }
});

test('the physics set survives the text format', () => {
  const plain = { title: PHYSICS.title, questions: PHYSICS.questions.map(({ misconception, ...q }) => q) };
  assert.deepEqual(parseQuiz(quizToText(plain)), plain);
});
