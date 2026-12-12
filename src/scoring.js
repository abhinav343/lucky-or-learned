// Certainty-based marking (Gardner-Medwin): saying how sure you are changes the marks,
// so honest confidence is the best strategy.
export const LEVELS = ['Guessing', 'Fairly sure', 'Certain'];
export const MARKS = { right: [1, 2, 3], wrong: [0, -2, -6] };

export function category(correct, level) {
  if (correct) return level === 0 ? 'lucky' : 'learned';
  return level === 2 ? 'confident-mistake' : 'gap';
}

export function summarize(responses) {
  const n = responses.length;
  const counts = { learned: 0, lucky: 0, 'confident-mistake': 0, gap: 0 };
  let right = 0, cbm = 0;
  const byLevel = LEVELS.map(() => ({ n: 0, right: 0 }));
  const confidentMistakes = [];
  for (const r of responses) {
    const kind = category(r.correct, r.level);
    counts[kind]++;
    if (kind === 'confident-mistake') confidentMistakes.push(r.id);
    if (r.correct) right++;
    cbm += (r.correct ? MARKS.right : MARKS.wrong)[r.level];
    byLevel[r.level].n++;
    if (r.correct) byLevel[r.level].right++;
  }
  return {
    n,
    plain: n ? right / n : 0,
    cbm,
    cbmPercent: n ? (cbm / (3 * n)) * 100 : 0,
    counts,
    calibration: byLevel.map((b, level) => ({ level, n: b.n, rightRate: b.n ? b.right / b.n : null })),
    confidentMistakes,
  };
}
