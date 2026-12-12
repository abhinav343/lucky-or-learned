// Evaluation by simulation: 2,000 virtual students per setting on the built-in quiz.
// Run: node scripts/evaluate.mjs  -> results/evaluation.json, figures/*.svg
import { writeFileSync } from 'node:fs';
import { mulberry32, simulateStudent } from '../src/simulate.js';
import { summarize } from '../src/scoring.js';
import { PHYSICS } from '../src/questions.js';

const N = 2000, SEED = 2026, MISCONCEPTION_CERTAINTY = 0.7, OVERCONFIDENCE = [0, 0.2, 0.4];

function pearson(x, y) {
  const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = x[i] - mx, dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  return sxy / Math.sqrt(sxx * syy);
}
const r3 = v => Math.round(v * 1000) / 1000;

function run(overconfidence) {
  const rng = mulberry32(SEED);
  const truth = [], plain = [], cbm = [], held = [];
  const flags = { confident: { tp: 0, fp: 0 }, wrong: { tp: 0, fp: 0 } };
  let planted = 0, rightTotal = 0, rightLucky = 0, rightGuessed = 0;
  for (let s = 0; s < N; s++) {
    const k = rng(), m = rng() * 0.6;
    const known = new Set(), misconceptions = new Set();
    for (const q of PHYSICS.questions) {
      if (rng() < k) known.add(q.id); else if (rng() < m) misconceptions.add(q.id);
    }
    const responses = simulateStudent({ known, misconceptions, overconfidence, misconceptionCertainty: MISCONCEPTION_CERTAINTY, rng }, PHYSICS);
    const sum = summarize(responses);
    truth.push(known.size / PHYSICS.questions.length); plain.push(sum.plain); cbm.push(sum.cbmPercent); held.push(misconceptions.size);
    planted += misconceptions.size;
    rightTotal += sum.counts.learned + sum.counts.lucky; rightLucky += sum.counts.lucky;
    for (const r of responses) {
      if (r.correct && !known.has(r.id)) rightGuessed++;
      if (r.correct) continue;
      const real = misconceptions.has(r.id);
      flags.wrong[real ? 'tp' : 'fp']++;
      if (r.level === 2) flags.confident[real ? 'tp' : 'fp']++;
    }
  }
  // Students with the same plain score: does the understanding score put the one with fewer misconceptions higher?
  // The plain score cannot (it ties them), so 0.5 is the plain score's level.
  let pairs = 0, ordered = 0, higher = 0, ties = 0;
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    if (plain[a] !== plain[b] || held[a] === held[b]) continue;
    pairs++;
    const fewer = held[a] < held[b] ? a : b, more = fewer === a ? b : a;
    if (cbm[fewer] > cbm[more]) higher++; else if (cbm[fewer] === cbm[more]) ties++;
    ordered += cbm[fewer] > cbm[more] ? 1 : cbm[fewer] === cbm[more] ? 0.5 : 0;
  }
  const pr = f => ({ precision: r3(f.tp / (f.tp + f.fp)), recall: r3(f.tp / planted) });
  return {
    overconfidence,
    correlationWithKnowledge: { plainScore: r3(pearson(plain, truth)), understandingScore: r3(pearson(cbm, truth)) },
    sameScorePairs: { pairs, strictlyHigher: r3(higher / pairs), ties: r3(ties / pairs), withTiesAsHalf: r3(ordered / pairs), plainScore: 0.5 },
    // Guessed questions answered right, whatever the student said; and right answers the student rated "Guessing".
    rightAnswersThatCameFromGuessing: r3(rightGuessed / rightTotal),
    rightAnswersMarkedLucky: r3(rightLucky / rightTotal),
    misconceptionFlags: { allWrongAnswers: pr(flags.wrong), confidentMistakes: pr(flags.confident) },
  };
}

const results = {
  note: 'Simulated students, not real ones. See README for the model and its limits.',
  students: N, seed: SEED, questions: PHYSICS.questions.length, misconceptionCertainty: MISCONCEPTION_CERTAINTY,
  settings: OVERCONFIDENCE.map(run),
};
writeFileSync('results/evaluation.json', JSON.stringify(results, null, 2) + '\n');

// Grouped bar chart, one value axis from 0 to 1, two series.
const BLUE = '#257de0', ORANGE = '#f47230', INK = '#1f2a44', MUTED = '#5e6678', GRID = '#e6e0d4';
function chart(file, title, subtitle, series, rows, axisLabel, ref) {
  const W = 720, H = 440, L = 64, R = 24, T = 118, B = 70, pw = W - L - R, ph = H - T - B;
  const y = v => T + ph * (1 - v), group = pw / rows.length, bw = 56, gap = 2;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif">`;
  s += `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
  s += `<text x="${L}" y="34" font-size="19" font-weight="700" fill="${INK}">${title}</text>`;
  s += `<text x="${L}" y="58" font-size="13" fill="${MUTED}">${subtitle}</text>`;
  if (series.length > 1) series.forEach((ser, i) => {
    const x = L + i * 230;
    s += `<rect x="${x}" y="74" width="12" height="12" rx="2" fill="${ser.color}"/><text x="${x + 18}" y="85" font-size="13" fill="${INK}">${ser.name}</text>`;
  });
  for (let v = 0; v <= 1.0001; v += 0.25) {
    s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}" stroke-width="1"/>`;
    s += `<text x="${L - 8}" y="${y(v) + 4}" font-size="12" fill="${MUTED}" text-anchor="end">${v.toFixed(2)}</text>`;
  }
  s += `<text transform="translate(16 ${T + ph / 2}) rotate(-90)" font-size="12" fill="${MUTED}" text-anchor="middle">${axisLabel}</text>`;
  if (ref) {
    s += `<line x1="${L}" x2="${W - R}" y1="${y(ref.value)}" y2="${y(ref.value)}" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/>`;
    s += `<line x1="${L}" x2="${L + 28}" y1="80" y2="80" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/><text x="${L + 36}" y="84" font-size="13" fill="${INK}">${ref.label}</text>`;
  }
  rows.forEach((row, g) => {
    const cx = L + group * g + group / 2, x0 = cx - (bw * series.length + gap * (series.length - 1)) / 2;
    series.forEach((ser, i) => {
      const v = ser.value(row), x = x0 + i * (bw + gap), top = y(v), h = T + ph - top;
      s += `<path d="M${x} ${T + ph} V${top + 4} Q${x} ${top} ${x + 4} ${top} H${x + bw - 4} Q${x + bw} ${top} ${x + bw} ${top + 4} V${T + ph} Z" fill="${ser.color}"><title>${ser.name}, ${row.label}: ${v.toFixed(2)}</title></path>`;
      s += `<text x="${x + bw / 2}" y="${top - 6}" font-size="12" font-weight="600" fill="${INK}" text-anchor="middle">${v.toFixed(2)}</text>`;
    });
    s += `<text x="${cx}" y="${T + ph + 22}" font-size="13" fill="${INK}" text-anchor="middle">${row.label}</text>`;
  });
  s += `<text x="${L + pw / 2}" y="${H - 18}" font-size="12" fill="${MUTED}" text-anchor="middle">Share of guesses a student marks as "Fairly sure" or "Certain" (overconfidence)</text>`;
  s += `</svg>\n`;
  writeFileSync(file, s);
}
const rows = results.settings.map(r => ({ ...r, label: `${Math.round(r.overconfidence * 100)}%` }));
chart('figures/same-score-pairs.svg', 'Same plain score. Who holds fewer misconceptions?',
  `Pairs of simulated students with equal plain scores: share where the understanding score is strictly higher for the one with fewer`,
  [{ name: 'Understanding score', color: BLUE, value: r => r.sameScorePairs.strictlyHigher }],
  rows, 'Share of pairs ordered correctly', { value: 0.5, label: 'Plain score: always a tie, no better than a coin flip' });
chart('figures/misconception-precision.svg', 'How often is a flagged answer a real misconception?',
  `Precision of each flag against misconceptions planted in ${N.toLocaleString('en')} simulated students`,
  [{ name: 'Every wrong answer', color: ORANGE, value: r => r.misconceptionFlags.allWrongAnswers.precision },
   { name: 'Confident mistakes only', color: BLUE, value: r => r.misconceptionFlags.confidentMistakes.precision }], rows, 'Precision');

console.log(JSON.stringify(results.settings, null, 1));
