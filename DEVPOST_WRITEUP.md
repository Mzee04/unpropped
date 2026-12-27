# Unpropped — ConstructEd 2026

## Inspiration & Educational Problem (30%)

A 100 on homework can mean two things: the student understands it, or the help did the work. From the outside, they look the same.

**Unpropped** is a small browser instrument that shows a learner one supported question, takes the supports away in stages, and reports how much of the score is left.

ACT's 2026 report on grade inflation found that, for students whose average high school GPA rose from 3.23 to 3.43 between 2014-15 and 2023-24, the average ACT Composite fell from about 21.0 to 19.5. Bastani et al. (PNAS, 2025) saw a similar split: with unrestricted GPT-4, students did 48% better in practice, but on an unassisted exam they scored 17% lower than students who never had AI, while a guarded tutor largely avoided that harm.

These studies motivate the assisted-versus-unassisted problem; they do not validate Unpropped's specific three-stage sequence. They do suggest that a supported score alone cannot show what a learner can do once the support is gone.

## Creativity & Originality (25%)

Most education tools try to help the learner. Unpropped removes help and measures what happens. It is not a tutor, a hint chatbot, or a misconception classifier, and it never labels a learner.

Its main idea is the **stepwise support ledger**. Supports come off in a fixed order: answer choices, then the worked example, then the formula card. Each step removes deeper scaffolding: choices allow answering by recognition, a worked example shows the whole procedure, and a formula card only reminds the learner of the steps. Because the order is fixed, each stage's observed drop is a sequential observation, not an independent cause.

The result is an **observed support-removal performance gap**, not a diagnosis of learning loss or of dependence on AI.

## Prototype Quality & Functionality (25%)

Unpropped is a static React and TypeScript app with no login, no backend, and no model calls.

**Fire it for me** starts a seeded Fractions replay straight away: an assisted item marked 100 with all three supports on screen, then the supports come off, and it stops on the ledger showing 100% assisted versus 2/6 unassisted. On the ledger, **Control Student (scoring sanity check)** runs authored correct answers through the same scoring, which should give 100% assisted, 6/6 unassisted, and no gap.

**Take the help away** runs the protocol live for Fractions, Linear Equations, or Percent Change: 3 concepts × 7 items = 21 total, 18 unassisted. In each concept the six unassisted answers are all different, so typing one value every time scores at most 1/6.

Answers can be entered as `3/4`, `0.75`, `75%`, or `½`. If an entry cannot be read as a number, the app asks again instead of marking it wrong.

The ledger shows both scores, the gap, and a 95% Wilson interval for each score; the assisted interval is wide because the baseline is a single item (n = 1).

## Evaluation & Planning (20%)

The Evaluation tab simulates 1,000 made-up students in four groups. With the default seed, the help-reliant group averages 96% assisted and 50% unassisted, and the group written as understanding the skill averages 98% assisted and 96% unassisted. The careless-slips group, also written as knowing the skill, shows a false gap of at least 25 percentage points 8.4% of the time, versus 3.2% for the understanding group.

These group percentages are authored assumptions. The simulation checks that the instrument behaves as designed; it is not validation with real learners.

Limits: the items are not the ACT, simulated students are not real learners, and the items have not been piloted for equal difficulty. Next steps are more assisted items, a counterbalanced removal order, and a small pilot with real learners.

## AI Disclosure

Unpropped was built with Grok Bot and Cursor. Claude, ChatGPT, and DeepSeek reviewed the code and this write-up, and their verified findings were fixed before submission. The app itself makes no AI model calls.

## Links

- Live app: https://unpropped.vercel.app
- Source code: https://github.com/Mzee04/unpropped
- ACT report: https://www.act.org/content/dam/act/unsecured/documents/r2514-high-school-grade-inflation-and-academically-discrepant-college-readiness-indicators-2026-07.pdf
- Bastani et al. (PNAS, 2025): https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/
