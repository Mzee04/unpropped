# Unpropped — ConstructEd 2026 Devpost write-up

## Inspiration / Educational Problem (30%)

ConstructEd 2026 asks builders to go beyond the right answer, because college readiness is falling even as grades rise.

ACT Research Report 2026-07 (Edgar I. Sanchez) finds that average HSGPA rose from 3.23 in 2014-15 to 3.43 in 2023-24, while the average ACT Composite score fell from about 21.0 to 19.3 over the same period, and HSGPA discrepancy — grades substantially outpacing ACT scores — reached about 28% of students by the 2023-24 cohort after multiple imputation. A transcript can look ready when the underlying performance is not.

Bastani, Bastani, Sungu, Ge, Kabakci, and Mariman (PNAS, 2025) ran a high school mathematics field experiment. Unrestricted GPT-4 access raised practice grades by 48%. When the tool was taken away, unassisted exam scores were 17% lower than those of students who never had AI, and students did not realize they had learned less. The guarded AI tutor largely avoided that harm.

Related work on AI cognitive debt, including Charles Pandian's `ai_cognitive_debt`, an independent open-source repository that is partly simulated and not peer-reviewed journal research, describes the same performance-learning split: assisted production can look like mastery.

The educational problem Unpropped takes on is narrower and measurable: **a 100 can be standing on supports**. Teachers, students, and judges often see only the assisted mark.

## Creativity and Originality (25%)

Unpropped is not a tutor, not a hint-loan chatbot, and not a misconception classifier. It is a clean instrument for **assisted-versus-unassisted grade discrepancy**.

The original move is the **stepwise support ledger**. Instead of a single before/after contrast, the protocol removes supports in a fixed order:

1. Answer choices
2. Worked example
3. Formula card

Each stage reports an **observed drop**. The UI states plainly that removal order is fixed, so stage drops are sequential observations, not independent causal shares.

A separate **Control Student (Understands)** button shows 100% assisted and 6/6 unassisted on the same items. It shows that an unpropped learner who understands scores 6/6 with a 0 pp gap; its answers are authored as correct, so it checks the scoring and ledger rather than standing in for a real learner.

The product also refuses learner labels. There is no "at-risk," "cheater," or misconception tag. The output is a measurement.

## Quality of Prototype (25%)

Unpropped is a static Vite + React + TypeScript + Tailwind app. It runs with zero LLM, zero login, zero API keys, and zero backend.

The first screen is the workbench, not a marketing hero.

- **Fire it for me** walks a judge through a seeded Fractions replay: an assisted item marked 100 with all three supports visible, then Take the help away, then the gap and ledger (assisted 100% versus unassisted 2/6), where it stops. The replay starts paused, each beat lasts 3 seconds, and clicking **Fire it for me** again restarts it from the first beat. Pause and step controls are on screen.
- **Take the help away** lets a judge or learner pick Fractions, Linear Equations, or Percent Change and run the protocol live.

Each concept has 7 authored items: 1 assisted baseline and 6 unassisted items authored to match in skill and step count, with different numbers. They have not been empirically piloted for equal difficulty. The Linear Equations answers are all different, so typing one number every time scores at most 1/6 unassisted.

Unassisted items show no "Method used" menu, so no solution steps appear once the supports are off. The parser accepts `3/4`, `0.75`, `75%`, decimals without a leading zero such as `.875`, trailing dots such as `5.`, unicode fractions such as `½`, and a leading `$`. Decimals within 0.006 of the exact value count as correct, so two-decimal rounding such as `0.92` for `11/12` or `0.56` for `5/9` is accepted, while `0.90` and `0.50` are not. An entry that cannot be read as a number or fraction is sent back for re-entry instead of being marked wrong. Enter records an answer, and a run in progress survives switching tabs. Unit tests recompute every answer and check these parser rules.

The ledger reports:

- Assisted versus unassisted gap, for example Assisted 100% versus Unassisted 2/6 (33%), labeled a protocol-level performance gap
- Wilson 95% intervals on both scores: the assisted baseline (1/1 spans about 21% to 100%) and the six unassisted items (2/6 spans about 10% to 70%)
- Observed drop at each removal stage

The visual design is a light paper-and-ink measurement workbench with tabular numerals, readable at desktop and mobile widths.

## Evaluation and Planning (20%)

The Evaluation tab runs a deterministic 1,000-student simulation in the browser, with a seeded PRNG and a Re-run with new seed button. The archetype percentages are authored assumptions: the simulation draws random outcomes from them and never runs the app's questions, parser, or scoring, so it is an assumption-driven instrument check, not empirical validation of real learners. Four archetypes are labeled in plain language:

1. **Understands** — high accuracy on every stage, minimal gap
2. **Leans on Supports** — high assisted score, steep observed drops after the worked example and formula card come off
3. **Guesses** — about 25% on four-choice assisted items, then near 0% on free entry once choices are removed, so Stage 1's drop is not overstated
4. **Careless Slips** — understands the concept, with the same occasional slip rate in assisted and unassisted conditions

The tab shows summary tables, gap distributions covering all 1,000 simulated students (including gaps below -20 pp), observed stage drops by archetype, and false-gap rates for both Understands and Careless Slips, the two archetypes written as knowing the material. Vitest checks seeded reproducibility and these invariants.

Honest limits, stated in the app and here:

- These 18 unassisted items are not the ACT.
- Simulated students are not real classroom learners, and the simulation's archetype percentages are authored assumptions.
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
- Related work (independent open-source repository): https://github.com/CharlesPandian/ai_cognitive_debt
