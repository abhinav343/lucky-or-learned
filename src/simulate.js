// Virtual students for checking what confidence ratings add. Each student
// knows some questions, holds a misconception on some, and guesses the rest.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// overconfidence: chance a guess is rated above "Guessing" (half "Fairly sure", half "Certain").
// misconceptionCertainty: chance a misconception is held at "Certain" rather than "Fairly sure".
export function simulateStudent({ known, misconceptions, overconfidence, misconceptionCertainty = 1, rng }, quiz) {
  return quiz.questions.map(q => {
    let picked, level;
    if (known.has(q.id)) { picked = q.answer; level = rng() < 0.3 ? 1 : 2; }
    else if (misconceptions.has(q.id)) { picked = q.misconception; level = rng() < misconceptionCertainty ? 2 : 1; }
    else { picked = Math.floor(rng() * q.options.length); level = rng() < overconfidence ? (rng() < 0.5 ? 1 : 2) : 0; }
    return { id: q.id, picked, level, correct: picked === q.answer };
  });
}
