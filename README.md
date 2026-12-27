# Unpropped

- **Live app:** https://unpropped.vercel.app
- **Source code:** https://github.com/Mzee04/unpropped

Unpropped is a static browser instrument for ConstructEd 2026. It measures **assisted versus unassisted grade discrepancy** and prints a **stepwise support ledger** showing what a 100 was standing on.

It is not a tutor, not a hint-loan app, and not a misconception classifier.

## Problem

ConstructEd's prompt is that college readiness is falling while GPAs stay the same. ACT Research Report 2026-07 reports that HSGPA rose from 3.23 (2014-15) to 3.43 (2023-24), while HSGPA discrepancy reached about 28% by 2023-24. Bastani et al. (PNAS, 2025) found that unrestricted GPT-4 raised practice grades 48% while unassisted exam scores dropped 17%.

A high assisted mark can hide a score that cannot stand once supports come off.

## What the app does

The first screen is the workbench.

- **Fire it for me**: a seeded replay of a Fractions item marked 100 with all three supports visible, then three removal stages, the gap, the ledger, and a control student who scores 6/6 unassisted.
- **Take the help away**: live protocol for Fractions, Linear Equations, or Percent Change.

Protocol per concept:

1. Assisted baseline, 1 item, all supports on: four choices, worked example, formula card.
2. Stage 1, 2 matched items: choices off.
3. Stage 2, 2 matched items: worked example off.
4. Stage 3, 2 matched items: formula card off.

The six unassisted items keep the same skill, step count, and difficulty, with different numbers. The parser accepts equivalent forms such as `3/4`, `0.75`, and `75%` where they match, and is whitespace-tolerant.

Output:

- Assisted versus unassisted gap
- One Wilson 95% interval covering all six unassisted items
- Support ledger with **observed drop** at each stage
- Control Student toggle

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
- Simulated students are not real classroom learners.
- Fixed removal order yields observed drops, not independent causal shares.
- Unpropped measures support-dependent score discrepancy, not full college readiness.

## Citations

- Edgar I. Sanchez, ACT Research Report (July 2026), *High School Grade Inflation and Academically Discrepant College Readiness Indicators*: https://www.act.org/content/dam/act/unsecured/documents/r2514-high-school-grade-inflation-and-academically-discrepant-college-readiness-indicators-2026-07.pdf
- Bastani et al., PNAS (2025), *Generative AI without guardrails can harm learning: Evidence from high school mathematics*: https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/
- Charles Pandian, *ai_cognitive_debt*: https://github.com/CharlesPandian/ai_cognitive_debt

## AI disclosure

ConstructEd 2026 allows AI tools and encourages disclosure. This repository was built with an AI coding agent. The shipped app itself makes no model calls.
