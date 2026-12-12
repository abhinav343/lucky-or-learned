# Lucky or Learned?

**A quiz that knows when you guessed.** Answer each question, then say how sure you are. The results separate what you
have learned from what was luck, and show the wrong answers you were *certain* about: your misconceptions.

**Try it:** https://abhinav343.github.io/lucky-or-learned/

## The problem

A score of 8 out of 10 hides two things. Some of those 8 were lucky guesses, so the student thinks they know something
they don't. And some of the 2 wrong answers were given with full confidence. Those are misconceptions, the hardest
thing to unlearn. An ordinary quiz scores a confident misconception exactly like an honest "I don't know", so neither
the student nor the teacher can see it.

Physics is full of these. Many people believe a moving object needs a force to keep it going, or that heavier things
fall faster. The built-in quiz is 12 original questions on misconceptions like these.

## How it works

1. **Answer** each question.
2. **Say how sure you are:** *Guessing*, *Fairly sure* or *Certain*. You can't go on until you pick both.
3. **See your results**, split four ways:

| | Sure | Not sure |
|---|---|---|
| **Right** | **Learned** | **Lucky**: right, but a guess |
| **Wrong** | **Confident mistake**: a misconception, shown first, with the explanation | **Honest gap**: you knew you didn't know |

The results also show:

- The **plain score** beside an **understanding score** (see below).
- A **calibration chart**: when you said "Certain", how often were you right? When you said "Guessing"?
- A note when your confidence doesn't match your accuracy ("When you said Certain, you were right 71% of the time").
- A before-and-after question, "How well do you think you understand this topic?", and a **Copy my results** button.

**For teachers:** *Make your own quiz* takes questions in a plain-text format and turns them into a link. The whole
quiz travels inside the link, so there is no server, no account and no data stored anywhere.

```
# Title of the quiz

Q: The question
- a wrong option
* the right option
> What to read if you got it wrong.
```

## The understanding score

Lucky or Learned? uses **certainty-based marking**, developed by A. R. Gardner-Medwin at University College London:

| | Guessing | Fairly sure | Certain |
|---|---|---|---|
| Right | +1 | +2 | +3 |
| Wrong | 0 | −2 | −6 |

The understanding score is the total as a percentage of the maximum. This scheme rewards honesty. If you think
you have less than a 2 in 3 chance of being right, "Guessing" earns the most on average. Between 2 in 3 and 4 in 5,
"Fairly sure" does. Above 4 in 5, "Certain" does. So bluffing doesn't pay, and saying "I'm not sure" is never punished.
These ranges are the shaded bands on the calibration chart.

## Does it work? Evaluation by simulation

To test what the confidence ratings add before trying it on real students, `scripts/evaluate.mjs` simulates 2,000
virtual students on the built-in quiz. Each student:

- knows a random share of the questions and answers those correctly ("Fairly sure" or "Certain"),
- holds misconceptions on some of the rest and picks the misconception option ("Certain" 70% of the time,
  otherwise "Fairly sure"), and
- guesses the remaining questions at random.

The overconfidence setting is the share of guesses a student marks above "Guessing", split evenly between "Fairly sure"
and "Certain". Results (seed 2026, `results/evaluation.json`):

| Overconfidence | 0% | 20% | 40% |
|---|---|---|---|
| Same plain score: pairs where the understanding score ranks the student with fewer misconceptions higher | **91%** | **82%** | **77%** |
| A flagged answer is a real misconception: *every wrong answer* | 39% | 39% | 39% |
| A flagged answer is a real misconception: *confident mistakes only* | **100%** | **82%** | **70%** |
| Share of misconceptions caught by "confident mistakes" | 70% | 70% | 71% |
| Share of right answers that were guesses | 19% | 15% | 11% |
| Correlation with how many questions the student knows: plain score | 0.94 | 0.93 | 0.93 |
| Correlation with how many questions the student knows: understanding score | 0.86 | 0.88 | 0.89 |

![Same plain score: the understanding score ranks the student with fewer misconceptions higher](figures/same-score-pairs.svg)

![Precision of misconception flags](figures/misconception-precision.svg)

What this shows:

- **Two students with the same plain score are not the same.** The plain score can't tell them apart. In 77–91% of
  such pairs, the understanding score ranks the one with fewer misconceptions higher.
- **"Confident mistakes" point to real misconceptions.** Flagging every wrong answer would be right only 39% of the
  time. Flagging only confident mistakes is right 70–100% of the time, depending on how overconfident students are.
  The cost is that it misses the 30% of misconceptions held without certainty.
- **One honest finding against it:** if all you want is to rank students by how many questions they know, the plain
  score is slightly better (0.93 against 0.86–0.89). The understanding score deliberately punishes confident wrong
  beliefs, which isn't the same as knowing less. It measures something different, and that is the point.

**Limits.** These are simulated students. The model is ours, so the numbers show what the method *can* do when
students behave as modelled, not how real students behave. That is what the student tests below are for.

## Tests with real students

**Not done yet.** `docs/testing-kit.md` is a 10-minute protocol for trying the quiz with students, including a
before-and-after self-rating and a table for the results. Results will be added here only once they exist.

## Running it

No build step and no libraries. Serve the folder with any static server, for example
`python -m http.server`, and open `http://localhost:8000`.

```
node --test tests/          # 21 tests
node scripts/evaluate.mjs   # rerun the simulation and redraw the charts
```

| File | What it does |
|---|---|
| `src/scoring.js` | Certainty-based marks, the four categories, calibration |
| `src/format.js` | The teacher text format and share links |
| `src/questions.js` | The 12 built-in physics questions |
| `src/simulate.js` | Virtual students for the evaluation |
| `app.js`, `index.html`, `style.css` | The page |

## Privacy

Nothing leaves the page. There is no server, no account, no cookies and no analytics. A shared quiz lives in the part
of the link after `#`, which browsers don't send to the server.

## How this was made

Built by Abhinav Gupta. The questions are original, written for this project.

## License

MIT
