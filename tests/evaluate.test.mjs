import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const results = JSON.parse(readFileSync(new URL('../results/evaluation.json', import.meta.url)));

test('evaluation reports the true share of right answers that came from guessing, apart from the Lucky label', () => {
  for (const s of results.settings) {
    assert.ok(s.rightAnswersThatCameFromGuessing > 0, 'true guess share');
    assert.ok(s.rightAnswersMarkedLucky >= 0, 'share rated "Guessing"');
    assert.equal(s.shareOfRightAnswersThatWereGuesses, undefined, 'old, misleading name');
  }
});

test('same-score pairs report the strict rate and the tie share', () => {
  for (const s of results.settings) {
    const p = s.sameScorePairs;
    assert.ok(p.strictlyHigher > 0 && p.ties >= 0 && p.strictlyHigher + p.ties <= 1);
  }
});
