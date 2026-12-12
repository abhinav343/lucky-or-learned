// The sentences on the start and results pages, kept apart from the page so they can be tested.
const pct = r => Math.round(r * 100);
const plural = (n, one, many) => (n === 1 ? one : many);

export function duration(n) {
  const minutes = Math.max(1, Math.round(n / 2));
  return `${n} ${plural(n, 'question', 'questions')} · about ${minutes} ${plural(minutes, 'minute', 'minutes')}`;
}

export function headline(s) {
  const m = s.counts['confident-mistake'], l = s.counts.lucky;
  if (m) return `You were certain about ${m} wrong ${plural(m, 'answer', 'answers')}. Those are the ones to fix first: they are below.`;
  if (l) return `No confident mistakes. But ${l} of your right answers ${plural(l, 'was a guess', 'were guesses')}, so it is worth checking ${plural(l, 'it', 'them')}.`;
  const g = s.counts.gap;
  if (g) return `No confident mistakes and no lucky guesses. Your ${g} honest ${plural(g, 'gap is', 'gaps are')} below, with what to read.`;
  return 'No confident mistakes and no lucky guesses. You know what you know.';
}

// Each confidence level scores best in a band of accuracy (certainty-based marking):
// Guessing below 2 in 3, Fairly sure from 2 in 3 to 4 in 5, Certain above 4 in 5.
const IN_BAND = [r => r <= 2 / 3, r => r >= 2 / 3 && r <= 0.8, r => r >= 0.8];

export function calibrationNote(s) {
  if (!s.n) return '';
  const [guess, fairly, certain] = s.calibration;
  if (certain.n && certain.rightRate < 0.8)
    return `When you said "Certain", you were right ${pct(certain.rightRate)}% of the time. Certain should mean better than 4 in 5, so you are sometimes surer than you should be.`;
  if (fairly.n && fairly.rightRate < 2 / 3)
    return `When you said "Fairly sure", you were right ${pct(fairly.rightRate)}% of the time. Fairly sure should mean about 2 in 3 or better, so you are sometimes surer than you should be.`;
  if (guess.n >= 3 && guess.rightRate > 2 / 3)
    return `When you said "Guessing", you were right ${pct(guess.rightRate)}% of the time. You know more than you think: trust yourself a little more.`;
  if (fairly.n >= 3 && fairly.rightRate > 0.8)
    return `When you said "Fairly sure", you were right ${pct(fairly.rightRate)}% of the time. You could have said "Certain" more often.`;
  if (s.calibration.every((c, k) => !c.n || IN_BAND[k](c.rightRate)))
    return 'Your confidence matches how often you are right. That is a real skill.';
  return 'There were too few answers at some confidence levels to say more about how well your confidence matches.';
}
