# Unpropped — ConstructEd 2026 Devpost write-up

## Inspiration / Educational Problem (30%)

ConstructEd 2026 asks builders to go beyond the right answer, because college readiness is falling while GPAs stay the same.

ACT Research Report 2026-07 (Edgar I. Sanchez) finds that average HSGPA rose from 3.23 in 2014-15 to 3.43 in 2023-24, while HSGPA discrepancy — grades substantially outpacing ACT scores — reached about 28% of students by the 2023-24 cohort after multiple imputation. A transcript can look ready when the underlying performance is not.

Bastani, Bastani, Sungu, Ge, Kabakci, and Mariman (PNAS, 2025) ran a high school mathematics field experiment. Unrestricted GPT-4 access raised practice grades by 48%. When the tool was taken away, exam scores fell 17% relative to students who never had it, and students did not realize they had learned less.

Related work on AI cognitive debt, including Charles Pandian's `ai_cognitive_debt` repository, describes the same performance-learning split: assisted production can look like mastery.

The educational problem Unpropped takes on is narrower and measurable: **a 100 can be standing on supports**. Teachers, students, and judges often see only the assisted mark.

## Creativity and Originality (25%)

Unpropped is not a tutor, not a hint-loan chatbot, and not a misconception classifier. It is a clean instrument for **assisted-versus-unassisted grade discrepancy**.

The original move is the **stepwise support ledger**. Instead of a single before/after contrast, the protocol removes supports in a fixed order:

1. Answer choices
2. Worked example
3. Formula card

Each stage reports an **observed drop**. The UI states plainly that removal order is fixed, so stage drops are sequential observations, not independent causal shares.

A one-click **Control Student (Understands)** path shows 100% assisted and 6/6 unassisted on the same items, proving the instrument does not invent a gap when mastery is real.

The product also refuses learner labels. There is no "at-risk," "cheater," or misconception tag. The output is a measurement.

## Quality of Prototype (25%)

Unpropped is a static Vite + React + TypeScript + Tailwind app. It runs with zero LLM, zero login, zero API keys, and zero backend.

The first screen is the workbench, not a marketing hero.

- **Fire it for me** walks a judge through a seeded Fractions replay: an assisted item marked 100 with all three supports visible, then Take the help away, then the gap, ledger, and control contrast. Pause and step controls are on screen.
- **Take the help away** lets a judge or learner pick Fractions, Linear Equations, or Percent Change and run the protocol live.

Each concept has 7 authored items: 1 assisted baseline and 6 unassisted items matched on skill, step count, and difficulty, with different numbers. Unit tests recompute every answer and check parser tolerance, including equivalent forms such as `3/4`, `0.75`, and `75%` where appropriate.

The ledger reports:

- Assisted versus unassisted gap, for example Assisted 100% versus Unassisted 2/6 (33%)
- One Wilson 95% interval covering all six unassisted items
- Observed drop at each removal stage

The visual design is a light paper-and-ink measurement workbench with tabular numerals, readable at desktop and mobile widths.

## Evaluation and Planning (20%)

The Evaluation tab runs a real deterministic 1,000-student simulation in the browser, with a seeded PRNG and a Re-run with new seed button. Four archetypes are labeled in plain language:

1. **Understands** — high accuracy on every stage, minimal gap
2. **Leans on Supports** — high assisted score, steep observed drops after the worked example and formula card come off
3. **Guesses** — about 25% on four-choice assisted items, then near 0% on free entry once choices are removed, so Stage 1's drop is not overstated
4. **Careless Slips** — understands the concept, with the same occasional slip rate in assisted and unassisted conditions

The tab shows summary tables, gap distributions, observed stage drops by archetype, and the false-gap rate on the Understands control group. Vitest checks seeded reproducibility and these invariants.

Honest limits, stated in the app and here:

- These 18 unassisted items are not the ACT.
- Simulated students are not real classroom learners.
- Fixed removal order yields observed drops, not independent causal attribution.
- Unpropped measures support-dependent score discrepancy, not full college readiness.

Next measurement work, if this instrument is used with real learners: more items per stage, counterbalanced removal orders, and classroom timing that keeps the same matched-item rule.

## AI disclosure

ConstructEd 2026 permits AI assistants and encourages disclosure. This prototype was built with an AI coding agent. The running app itself uses no model, no API key, and no backend.

## Links

- Live app: https://unpropped.vercel.app
- Source code: https://github.com/Mzee04/unpropped

- ACT report: https://www.act.org/content/dam/act/unsecured/documents/r2514-high-school-grade-inflation-and-academically-discrepant-college-readiness-indicators-2026-07.pdf
- Bastani et al.: https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/
- Related work: https://github.com/CharlesPandian/ai_cognitive_debt
