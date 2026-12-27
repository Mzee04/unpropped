# Unpropped

- **Live app:** https://unpropped.vercel.app
- **Source code:** https://github.com/Mzee04/unpropped

Unpropped is a static browser instrument for ConstructEd 2026. It measures **assisted versus unassisted grade discrepancy** and prints a **stepwise support ledger** showing what a 100 was standing on.

It is not a tutor, not a hint-loan app, and not a misconception classifier.

## Problem

ConstructEd's prompt is that college readiness is falling even as grades rise. ACT Research Report 2026-07 reports that HSGPA rose from 3.23 (2014-15) to 3.43 (2023-24), while the average ACT Composite score fell from about 21.0 to 19.5, and HSGPA discrepancy reached about 28% by 2023-24. Bastani et al. (PNAS, 2025) found that unrestricted GPT-4 raised practice grades 48% while unassisted exam scores were 17% lower than those of students who never had AI; the guarded AI tutor largely avoided that harm.

A high assisted mark can hide a score that cannot stand once supports come off.

## What the app does

The first screen is the workbench.

- **Fire it for me**: a seeded replay of a Fractions item marked 100 with all three supports visible, then three removal stages, ending on the ledger (assisted 100% vs unassisted 2/6). Clicking **Fire it for me** starts the replay from the first beat right away, and clicking it again restarts it from the beginning. Each beat lasts 3 seconds. Pause, step, and Restart controls are on screen. The **Control Student (scoring sanity check)** is a separate button on the ledger.
- **Take the help away**: live protocol for Fractions, Linear Equations, or Percent Change.

Protocol per concept:

1. Assisted baseline, 1 item, all supports on: four choices, worked example, formula card.
2. Stage 1, 2 matched items: choices off.
3. Stage 2, 2 matched items: worked example off.
4. Stage 3, 2 matched items: formula card off.

The six unassisted items are authored to match in skill and step count, with different numbers. They have not been empirically piloted for equal difficulty. In every concept, the six unassisted answers are all different numbers, so typing any single value every time scores at most 1/6 unassisted.

The parser is whitespace-tolerant and accepts equivalent forms such as `3/4`, `0.75`, and `75%` where they match, plus decimals without a leading zero (`.875`, `.5`), trailing dots (`5.`), unicode fractions (`½`, `¾`, `⅔`, `⅞`, ...), and a leading currency sign (`$138`). A decimal within 0.006 of the exact value is accepted, so two-decimal rounding such as `0.92` for `11/12` or `0.56` for `5/9` counts as correct, while near misses such as `0.90` or `0.50` do not. If an entry cannot be read as a number or fraction, the app asks the student to re-enter it instead of recording it as wrong. Unassisted items have no "Method used" menu, so no solution steps are shown once the supports are off. Press Enter to record an answer.

Output:

- Assisted versus unassisted gap, labeled a protocol-level performance gap
- Wilson 95% intervals on both the assisted baseline (1/1 spans about 21% to 100%) and the six unassisted items (2/6 spans about 10% to 70%)
- Support ledger with **observed drop** at each stage
- Control Student (scoring sanity check) button, which feeds authored correct answers through the same scoring and shows 100% assisted, 6/6 unassisted, and a 0 pp gap

No learner labels are assigned.

## Architecture

- Vite + React + TypeScript + Tailwind CSS
- Vitest for item math, parser tolerance, Wilson/gap math, and simulation invariants
- Zero LLM, zero login, zero API keys, zero backend
- Seeded mulberry32 PRNG for the 1,000-student simulation

## Local run and test

```bash
npm install
npm test
npm run build
npm run dev
```

The dev server binds to `http://127.0.0.1:4173`.

## Honest limits

- These 18 unassisted items are not the ACT.
- Simulated students are not real classroom learners. The Evaluation tab's archetype percentages are authored assumptions for an assumption-driven instrument check; the simulation draws random outcomes from them and does not run the app's questions, parser, or scoring, so it is not empirical validation. The gap histogram counts all 1,000 simulated students, including gaps below -20 pp, and false-gap rates are shown for both Understands and Careless Slips.
- Fixed removal order yields observed drops, not independent causal shares.
- Unpropped measures support-dependent score discrepancy, not full college readiness.

## Citations

- Edgar I. Sanchez, ACT Research Report (July 2026), *High School Grade Inflation and Academically Discrepant College Readiness Indicators*: https://www.act.org/content/dam/act/unsecured/documents/r2514-high-school-grade-inflation-and-academically-discrepant-college-readiness-indicators-2026-07.pdf
- Bastani et al., PNAS (2025), *Generative AI without guardrails can harm learning: Evidence from high school mathematics*: https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/
- Charles Pandian, *ai_cognitive_debt*, an independent open-source repository (partly simulated, not peer-reviewed journal research): https://github.com/CharlesPandian/ai_cognitive_debt

## License

MIT © 2026 Toyyib Olamilekan. See [LICENSE](LICENSE).

## AI disclosure

ConstructEd 2026 allows AI tools and encourages disclosure. This repository was built with an AI coding agent. The shipped app itself makes no model calls.
