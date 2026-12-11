# The crew: how agents work on this site

This site is maintained by a crew of real Claude Code agents. Each one is
defined in `.claude/agents/`. The lead (the main Claude Code session, run
with the `/crew` command) splits a brief into jobs, starts the agents (several
at once), collects their records, and lets the builder fix what they found.

Every run leaves a record in `crew/runs/<run>/`, and every fix is its own git
commit. The homepage replay and the `/build` page are generated from these
records (`node scripts/crew-record.mjs <run>`), so what visitors see is what
the agents actually did.

## The crew

| Agent file      | Role     | Tool (in the replay) | Job                                               |
| --------------- | -------- | -------------------- | ------------------------------------------------- |
| site-research   | research | loupe                | Reads the CV and the site data, maps facts to sheets |
| site-design     | design   | set square           | Renders the page and checks layout at three widths |
| site-copy       | copy     | pencil               | Checks wording: plain English, house rules         |
| site-review     | review   | rubber stamp         | Checks every figure and fact against the CV        |
| site-build      | build    | technical pen        | Fixes accepted findings, one commit per fix        |

Several copies of an agent can run in one run; each copy gets a number
(`review-01`, `review-02`) and its own scope.

## Sheets

| Code  | Section id   | Name              | Main source file                          |
| ----- | ------------ | ----------------- | ----------------------------------------- |
| A-000 | top          | Cover             | src/site/sections/HeroA.tsx, AxonStack.tsx |
| A-101 | principles   | Principles        | src/site/sections/AboutA.tsx              |
| A-201 | production   | Production record | src/site/sections/ExperienceA.tsx, SectionDrawing.tsx |
| A-301 | systems      | Selected systems  | src/site/sections/ProjectsA.tsx, src/components/projects/* |
| A-401 | toolkit      | Evidence matrix   | src/site/sections/MatrixA.tsx             |
| A-501 | training     | Qualifications    | src/site/sections/ClosingA.tsx (EducationA) |
| A-601 | deploy       | Handover          | src/site/sections/ClosingA.tsx (ContactA)  |

Facts live in `src/data/profile.ts`. The CV is the source of truth:
`public/documents/Adem_Belguith_CV.pdf` (French: `Adem_Belguith_CV_FR.pdf`).

## House rules (every agent applies them)

1. The CV wins. A number or fact on the site that the CV does not support is a finding.
   The CV is one page, so some projects are left off it for space. DeepEmotion and the
   LegisSearch 0.65 threshold come from Adem's earlier, longer CV and stay (his decision,
   run 03). The personal projects A-304 to A-307 take their numbers from their own repositories.
2. The EY client is never named anywhere on the site.
3. Plain English first, tools second. No semicolons in site copy.
4. Never invent results, dates, numbers or employers.
5. Report only real problems. "Checked, nothing to fix" is a good result.

## The record each agent writes

Each agent writes exactly one file, `crew/runs/<run>/<agent-id>.json`, and
nothing else (only the builder edits site files):

```json
{
  "agent": "review-01",
  "role": "review",
  "scope": "Figures on sheets A-201 and A-301",
  "steps": [
    { "sheet": "A-201", "kind": "check", "text": "Checked the 5 outcome figures against the CV" },
    {
      "sheet": "A-301",
      "kind": "found",
      "id": "review-01#1",
      "text": "Plain one-line statement of the problem",
      "where": "src/data/profile.ts line 226",
      "selector": "#systems article:nth-of-type(2)",
      "fix": "What should change"
    }
  ]
}
```

- `kind` is `check` (something you actually did), `found` (a real problem) or,
  for the builder only, `fixed` / `skipped`.
- `text` is one short plain sentence, written for a visitor (it is shown on the site).
- `selector` (optional) is a CSS selector for the element on the page.
- The builder adds `"finding": "review-01#1"` and `"commit": "<hash>"` to each `fixed` step.

## Commits

Only the builder commits, one fix per commit. If the builder stops before it is
done (a usage limit, an error), the lead may finish the accepted fixes itself:
same format with `Agent: lead`, and a `fixed` step in lead.json for each.


```
build-01: <what changed, plain words>

<why, one or two lines>

Agent: build-01
Run: <run>
Sheet: A-301
Finding: review-01#1
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
