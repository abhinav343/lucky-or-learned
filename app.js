import { LEVELS, category, summarize } from './src/scoring.js';
import { parseQuiz, quizToText, encodeQuiz, decodeQuiz } from './src/format.js';
import { PHYSICS } from './src/questions.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const screens = ['start', 'quiz', 'results', 'make'];
const show = name => { screens.forEach(s => { $(s).hidden = s !== name; }); window.scrollTo(0, 0); };

// Calibration bands from certainty-based marking: each level scores best in this range of accuracy.
const BANDS = [[0, 67], [67, 80], [80, 100]];
const LEVEL_HINTS = ['less than 2 in 3 chance', 'about 2 in 3 or more', 'more than 4 in 5'];

let quiz = PHYSICS, builtIn = true, i = 0, answers = [], picked = null, level = null, pre = null, post = null;

function scale(container, onPick) {
  container.replaceChildren(...[1, 2, 3, 4, 5].map(v => {
    const b = el('button', { className: 'choice', textContent: String(v), type: 'button' });
    b.setAttribute('aria-checked', 'false'); b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', `${v} out of 5`);
    b.onclick = () => { [...container.children].forEach(c => c.setAttribute('aria-checked', String(c === b))); onPick(v); };
    return b;
  }));
}

function loadStart() {
  $('quiz-title').textContent = quiz.title || 'Quiz';
  $('quiz-source').textContent = builtIn ? 'Built-in quiz' : 'Quiz shared by a teacher';
  const n = quiz.questions.length;
  $('quiz-count').textContent = `${n} question${n === 1 ? '' : 's'} · about ${Math.max(1, Math.round(n / 2))} minute${n < 4 ? '' : 's'}`;
  pre = null; scale($('pre-scale'), v => { pre = v; });
  show('start');
}

function radio(container, labels, onPick) {
  container.replaceChildren(...labels.map((label, k) => {
    const b = el('button', { className: 'choice', type: 'button' });
    if (Array.isArray(label)) b.append(label[0], el('small', { textContent: label[1] })); else b.textContent = label;
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
    b.onclick = () => { [...container.children].forEach(c => c.setAttribute('aria-checked', String(c === b))); onPick(k); };
    return b;
  }));
}

function renderQuestion() {
  const q = quiz.questions[i];
  picked = null; level = null; $('next').disabled = true;
  $('bar').style.width = `${(i / quiz.questions.length) * 100}%`;
  $('qnum').textContent = `Question ${i + 1} of ${quiz.questions.length}`;
  $('qtext').textContent = q.text;
  const ready = () => { $('next').disabled = picked === null || level === null; };
  radio($('options'), q.options, k => { picked = k; ready(); });
  radio($('levels'), LEVELS.map((name, k) => [name, LEVEL_HINTS[k]]), k => { level = k; ready(); });
  $('next').textContent = i === quiz.questions.length - 1 ? 'See my results' : 'Next';
}

$('begin').onclick = () => { i = 0; answers = []; show('quiz'); renderQuestion(); };
$('next').onclick = () => {
  const q = quiz.questions[i];
  answers.push({ id: q.id, picked, level, correct: picked === q.answer });
  i++;
  if (i < quiz.questions.length) { renderQuestion(); $('qtext').focus?.(); window.scrollTo(0, 0); }
  else renderResults();
};

function item(kind, tag, q, a) {
  const box = el('div', { className: `item ${kind}` });
  box.append(el('p', { className: 'tag', textContent: tag }), el('p', {}, el('b', { textContent: q.text })));
  if (!a.correct) box.append(el('p', { textContent: `You answered: ${q.options[a.picked]} (${LEVELS[a.level].toLowerCase()})` }));
  box.append(el('p', { textContent: `${a.correct ? 'Right answer' : 'The right answer'}: ${q.options[q.answer]}` }));
  if (kind === 'mistake' && builtIn && q.misconception === a.picked) box.append(el('p', { className: 'muted small', textContent: 'This is one of the best-known misconceptions in physics. Many adults hold it too.' }));
  if (q.explain) box.append(el('p', { className: 'muted', textContent: q.explain }));
  return box;
}

function renderResults() {
  const s = summarize(answers);
  const byId = Object.fromEntries(quiz.questions.map(q => [q.id, q]));
  const right = answers.filter(a => a.correct).length;
  $('plain').textContent = `${right}/${s.n}`;
  $('understanding').textContent = `${Math.round(s.cbmPercent)}%`;
  $('n-learned').textContent = s.counts.learned; $('n-lucky').textContent = s.counts.lucky;
  $('n-mistake').textContent = s.counts['confident-mistake']; $('n-gap').textContent = s.counts.gap;
  const m = s.counts['confident-mistake'], l = s.counts.lucky;
  $('headline').textContent = m
    ? `You were certain about ${m} wrong answer${m === 1 ? '' : 's'}. Those are the ones to fix first: they are below.`
    : l ? `No confident mistakes. But ${l} of your right answer${l === 1 ? ' was a guess' : 's were guesses'}, so it is worth checking ${l === 1 ? 'it' : 'them'}.`
    : 'No confident mistakes and no lucky guesses. You know what you know.';

  $('calibration').replaceChildren(...s.calibration.map(c => {
    const [lo, hi] = BANDS[c.level], rate = c.rightRate === null ? null : Math.round(c.rightRate * 100);
    const track = el('div', { className: 'cal-track' });
    const band = el('div', { className: 'cal-band' }); band.style.left = `${lo}%`; band.style.width = `${hi - lo}%`;
    track.append(band);
    if (rate !== null) { const fill = el('div', { className: 'cal-fill' }); fill.style.width = `${Math.max(rate, 1)}%`; track.append(fill); }
    track.setAttribute('aria-label', rate === null ? `${LEVELS[c.level]}: no answers` : `${LEVELS[c.level]}: right ${rate}% of the time`);
    return el('div', { className: 'cal-row' }, el('span', { textContent: `${LEVELS[c.level]} (${c.n})` }), track,
      el('span', { className: 'cal-val', textContent: rate === null ? 'none' : `${rate}%` }));
  }));
  const certain = s.calibration[2], guess = s.calibration[0];
  $('calib-note').textContent = certain.n && certain.rightRate < .8
    ? `When you said "Certain", you were right ${Math.round(certain.rightRate * 100)}% of the time. Certain should mean better than 4 in 5, so you are sometimes surer than you should be.`
    : guess.n >= 3 && guess.rightRate > .67
      ? `When you said "Guessing", you were right ${Math.round(guess.rightRate * 100)}% of the time. You know more than you think: trust yourself a little more.`
      : s.n ? 'Your confidence matches how often you are right. That is a real skill.' : '';

  const groups = [
    ['confident-mistake', 'mistake', 'Confident mistake', 'Confident mistakes: fix these first'],
    ['lucky', 'lucky', 'Lucky', 'Lucky: right, but you were guessing'],
    ['gap', 'gap', 'Honest gap', 'Honest gaps: you knew you weren\'t sure'],
    ['learned', 'learned', 'Learned', 'Learned'],
  ];
  const kindOf = a => category(a.correct, a.level);
  $('lists').replaceChildren(...groups.flatMap(([key, cls, tag, title]) => {
    const list = answers.filter(a => kindOf(a) === key);
    if (!list.length) return [];
    return [el('h2', { textContent: `${title} (${list.length})` }), ...list.map(a => item(cls, tag, byId[a.id], a))];
  }));

  post = null; scale($('post-scale'), v => { post = v; });
  $('copied').hidden = true;
  $('copy').onclick = async () => {
    const text = [
      `Lucky or Learned? results: ${quiz.title || 'Quiz'}`,
      `Understanding before: ${pre ?? '-'}/5, after: ${post ?? '-'}/5`,
      `Plain score: ${right}/${s.n}. Understanding score: ${Math.round(s.cbmPercent)}%`,
      `Learned ${s.counts.learned}, lucky ${s.counts.lucky}, confident mistakes ${m}, honest gaps ${s.counts.gap}`,
      `Answers: ${answers.map(a => `${a.id}:${a.correct ? 'right' : 'wrong'}:${['G', 'F', 'C'][a.level]}`).join(' ')}`,
    ].join('\n');
    try { await navigator.clipboard.writeText(text); } catch { window.prompt('Copy your results:', text); }
    $('copied').hidden = false;
  };
  $('bar').style.width = '100%';
  show('results');
}
$('again').onclick = () => loadStart();

// Teacher view
const SAMPLE = quizToText({ title: 'My quiz', questions: [
  { id: 'q1', text: 'Which of these is a prime number?', options: ['21', '27', '29', '33'], answer: 2, explain: '29 has no divisors other than 1 and itself. 21 = 3 × 7, 27 = 3 × 9 and 33 = 3 × 11.' },
  { id: 'q2', text: 'Half of a half is', options: ['a quarter', 'one', 'a half'], answer: 0, explain: '½ × ½ = ¼.' },
] });
let draft = null;
function checkDraft() {
  try {
    draft = parseQuiz($('editor').value);
    $('parse-status').className = 'small ok';
    $('parse-status').textContent = `Looks good: ${draft.questions.length} question${draft.questions.length === 1 ? '' : 's'}.`;
  } catch (e) {
    draft = null; $('parse-status').className = 'small error'; $('parse-status').textContent = e.message;
  }
  $('make-link').disabled = $('try').disabled = !draft;
}
function openMake() { if (!$('editor').value) $('editor').value = SAMPLE; checkDraft(); $('share').hidden = true; show('make'); }
$('editor').oninput = () => { checkDraft(); $('share').hidden = true; };
$('make-link').onclick = () => {
  if (!draft) return;
  const url = `${location.origin}${location.pathname}#q=${encodeQuiz(draft)}`;
  $('share-url').value = url; $('share').hidden = false;
  $('share-note').textContent = url.length > 8000 ? 'This link is very long. Some chat apps cut long links; if students report a broken link, split the quiz in two.' : 'Anyone with this link gets your quiz. Nothing is stored on any server.';
};
$('copy-link').onclick = async () => { try { await navigator.clipboard.writeText($('share-url').value); $('copy-link').textContent = 'Copied'; } catch { $('share-url').select(); } };
$('try').onclick = () => { if (draft) { quiz = draft; builtIn = false; history.replaceState(null, '', `#q=${encodeQuiz(draft)}`); $('link-error').hidden = true; loadStart(); } };

function route() {
  const h = location.hash;
  if (h === '#make') return openMake();
  $('link-error').hidden = true;
  if (h.startsWith('#q=')) {
    const q = decodeQuiz(h.slice(3));
    if (q) { quiz = q; builtIn = false; } else { quiz = PHYSICS; builtIn = true; $('link-error').hidden = false; }
  } else { quiz = PHYSICS; builtIn = true; }
  loadStart();
}
window.addEventListener('hashchange', route);
route();
