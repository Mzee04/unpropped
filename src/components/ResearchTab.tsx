export function ResearchTab() {
  return (
    <div className="space-y-5">
      <section className="border border-rule bg-sheet p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Methodology</p>
        <h2 className="font-serif text-3xl">What Unpropped measures</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6">
          College readiness indicators can drift apart from grades. Unpropped is a clean measurement
          tool for assisted-versus-unassisted grade discrepancy. It records what a 100 was standing
          on, then removes supports in a fixed order and reports the remaining score. It does not
          tutor, lend hints, or classify misconceptions.
        </p>
      </section>

      <section className="border border-rule bg-sheet p-5">
        <h3 className="font-serif text-2xl">Protocol</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
          <li>Assisted baseline: one item, scored with four choices, a worked example, and a formula card visible.</li>
          <li>Stage 1: two matched items, choices off, worked example and formula card still on.</li>
          <li>Stage 2: two matched items, choices and worked example off, formula card still on.</li>
          <li>Stage 3: two matched items, all supports off.</li>
        </ol>
        <p className="mt-3 text-sm leading-6">
          The six unassisted items keep the same skill, step count, and difficulty, with different
          numbers. The gap is assisted rate minus unassisted rate. Uncertainty is one Wilson 95%
          interval over all six unassisted items. Stage drops are labeled observed drops because
          removal order is fixed.
        </p>
      </section>

      <section className="space-y-3">
        <article className="border border-rule bg-sheet p-5">
          <h3 className="font-serif text-xl">Sanchez, ACT Research Report, July 2026</h3>
          <p className="mt-2 text-sm leading-6">
            Edgar I. Sanchez, High School Grade Inflation and Academically Discrepant College
            Readiness Indicators. HSGPA rose from 3.23 in 2014-15 to 3.43 in 2023-24. After multiple
            imputation, HSGPA discrepancy reached about 28% by the 2023-24 cohort.
          </p>
          <a
            className="mt-2 inline-block text-sm underline"
            href="https://www.act.org/content/dam/act/unsecured/documents/r2514-high-school-grade-inflation-and-academically-discrepant-college-readiness-indicators-2026-07.pdf"
            target="_blank"
            rel="noreferrer"
          >
            ACT report PDF
          </a>
        </article>
        <article className="border border-rule bg-sheet p-5">
          <h3 className="font-serif text-xl">Bastani et al., PNAS, 2025</h3>
          <p className="mt-2 text-sm leading-6">
            Generative AI without guardrails can harm learning: Evidence from high school
            mathematics. Unrestricted GPT-4 raised practice grades by 48% while unassisted exam
            scores dropped 17%, and students did not realize they had learned less.
          </p>
          <a
            className="mt-2 inline-block text-sm underline"
            href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/"
            target="_blank"
            rel="noreferrer"
          >
            PMC article
          </a>
        </article>
        <article className="border border-rule bg-sheet p-5">
          <h3 className="font-serif text-xl">Related work</h3>
          <p className="mt-2 text-sm leading-6">
            Charles Pandian, ai_cognitive_debt: journal research on AI cognitive debt, including
            the performance-learning paradox after assistance is withdrawn.
          </p>
          <a
            className="mt-2 inline-block text-sm underline"
            href="https://github.com/CharlesPandian/ai_cognitive_debt"
            target="_blank"
            rel="noreferrer"
          >
            CharlesPandian/ai_cognitive_debt
          </a>
        </article>
      </section>

      <section className="border border-ink bg-chip p-5">
        <h3 className="font-serif text-xl">AI disclosure</h3>
        <p className="mt-2 text-sm leading-6">
          ConstructEd 2026 allows AI assistants and encourages disclosure. This prototype was built
          with an AI coding agent. The running app itself uses zero LLM calls, zero API keys, and
          zero backend. Scoring, parsing, Wilson intervals, and the 1,000-student simulation all
          run in the browser.
        </p>
      </section>
    </div>
  )
}
