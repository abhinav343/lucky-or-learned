// A plain-text quiz format a teacher can type, and a way to share a quiz inside a link.
//   # Title
//   Q: question            (one block per question, separated by blank lines)
//   - wrong option
//   * correct option
//   > explanation shown after the quiz
export function parseQuiz(text) {
  let title = '';
  const questions = [];
  const blocks = text.replace(/\r/g, '').split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines[0].startsWith('# ') && !questions.length && !title) { title = lines.shift().slice(2).trim(); if (!lines.length) continue; }
    const num = questions.length + 1;
    const q = { id: `q${num}`, text: '', options: [], answer: -1, explain: '' };
    for (const line of lines) {
      const tag = line.slice(0, 2), rest = line.slice(2).trim();
      if (/^q:/i.test(line)) q.text = line.slice(2).trim();
      else if (tag === '- ') q.options.push(rest);
      else if (tag === '* ') {
        if (q.answer !== -1) throw new Error(`Question ${num}: only one option can be marked with *`);
        q.answer = q.options.length; q.options.push(rest);
      } else if (tag === '> ') q.explain = q.explain ? `${q.explain} ${rest}` : rest;
      else if (!q.options.length) q.text = q.text ? `${q.text} ${line}` : line;
      else throw new Error(`Question ${num}: I don't understand the line "${line}"`);
    }
    if (!q.text) throw new Error(`Question ${num}: start it with "Q:"`);
    if (q.options.length < 2) throw new Error(`Question ${num}: give at least two options, each on a line starting with "- " or "* "`);
    if (q.answer === -1) throw new Error(`Question ${num}: mark the correct option with "* "`);
    questions.push(q);
  }
  if (!questions.length) throw new Error('This quiz has no questions yet.');
  return { title, questions };
}

export function quizToText(quiz) {
  const head = quiz.title ? [`# ${quiz.title}`] : [];
  return [...head, ...quiz.questions.map(q => [
    `Q: ${q.text}`,
    ...q.options.map((o, i) => `${i === q.answer ? '*' : '-'} ${o}`),
    ...(q.explain ? [`> ${q.explain}`] : []),
  ].join('\n'))].join('\n\n');
}

export function encodeQuiz(quiz) {
  const bytes = new TextEncoder().encode(JSON.stringify(quiz));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeQuiz(s) {
  try {
    if (!s || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    const quiz = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    // Re-check it through the text format, so a hand-edited link can't produce a broken quiz.
    return parseQuiz(quizToText(quiz));
  } catch {
    return null;
  }
}
