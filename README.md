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

| | Guessing | Fairly sure | Certain |
|---|---|---|---|
| **Right** | **Lucky**: right, but a guess | **Learned** | **Learned** |
| **Wrong** | **Honest gap**: you knew you didn't know | **Honest gap**: you weren't certain | **Confident mistake**: a misconception, shown first, with the explanation |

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
| Same plain score: pairs where the understanding score is strictly higher for the student with fewer misconceptions (ties) | **90%** (3%) | **81%** (4%) | **75%** (4%) |
| A flagged answer is a real misconception: *every wrong answer* | 39% | 39% | 39% |
| A flagged answer is a real misconception: *confident mistakes only* | **100%** | **81%** | **70%** |
| Share of misconceptions caught by "confident mistakes" | 70% | 70% | 71% |
| Right answers that came from guessing | 18% | 19% | 18% |
| Right answers the student marked "Guessing" (shown as Lucky) | 18% | 15% | 11% |
| Correlation with how many questions the student knows: plain score | 0.94 | 0.94 | 0.94 |
| Correlation with how many questions the student knows: understanding score | 0.86 | 0.88 | 0.89 |

![Same plain score: the understanding score ranks the student with fewer misconceptions higher](figures/same-score-pairs.svg)

![Precision of misconception flags](figures/misconception-precision.svg)

What this shows:

- **Two students with the same plain score are not the same.** The plain score can't tell them apart. In 75–90% of
  such pairs, the understanding score is strictly higher for the one with fewer misconceptions. Most of the rest are
  ties.
- **"Confident mistakes" point to real misconceptions.** Flagging every wrong answer would be right only 39% of the
  time. Flagging only confident mistakes is right 70–100% of the time, depending on how overconfident students are.
  The cost is that it misses the 30% of misconceptions held without certainty.
- **Lucky only catches guesses that students admit to.** About 18% of right answers are guesses in every setting. A
  student who marks guesses as "Fairly sure" or "Certain" leaves fewer of them in Lucky: 18% at 0% overconfidence,
  11% at 40%.
- **One honest finding against it:** if all you want is to rank students by how many questions they know, the plain
  score is slightly better (0.94 against 0.86–0.89). The understanding score deliberately punishes confident wrong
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
node --test                 # 34 tests
node scripts/evaluate.mjs   # rerun the simulation and redraw the charts
```

| File | What it does |
|---|---|
| `src/scoring.js` | Certainty-based marks, the four categories, calibration |
| `src/format.js` | The teacher text format and share links |
| `src/messages.js` | The sentences on the results page, such as the calibration note |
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
