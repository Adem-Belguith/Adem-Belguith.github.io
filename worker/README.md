# Assistant Worker

Answers free questions with a Workers AI model on Cloudflare's free plan. If it fails or runs out, the site uses its prepared answers.

## How it is deployed

Cloudflare builds this folder from the `main` branch on every push (Workers & Pages > portfolio-assistant), on the Workers **Free** plan, so going over the daily allowance gives an error and never a bill. The site finds it through `assistantUrl` in `src/assistant/config.ts`. Set that to `""` to switch the AI off.

To score it after changing the facts, the rules or the model, from the project's main folder:

```bash
ASSISTANT_URL=https://portfolio-assistant.adembg0.workers.dev npm run eval
```

In PowerShell: `$env:ASSISTANT_URL="https://..."; npm run eval`. Read the answers too: the score only checks the source and the key figure.

## What keeps it honest

- The model sees only the facts in `src/assistant/knowledge.ts`, plus up to four technical notes from `src/assistant/notes.ts` that fit the question, and must cite the ones it used. The notes are condensed from the project READMEs, so update them when those change. No valid source, no answer.
- Any figure that is not in those facts blocks the answer. This does not catch a real figure used for the wrong project, which is what the eval is for.

## Click counts

The opening scene adds one to a daily total when it is shown, when a visitor picks a button, scrolls past or does nothing, and when the replay is skipped or finished. Only the day, the event and the number are kept. To read them: Cloudflare dashboard > Durable Objects > the `Counter` namespace > Data Studio, type `site`, pick "Use this name" from the list, press Explore, then double-click the table `clicks`. Days are in UTC.

Visits, countries and referrers are in Cloudflare Web Analytics (Observability > Analytics > Web analytics), which uses no cookies. Its script tag is in `src/app/layout.tsx`.

## Limits

- 8 questions a minute per visitor, 300 characters each. Only the site's own address is accepted, though a script can fake that. The worst case is that the day's free allowance runs out and the site goes back to prepared answers.
- To change the model, edit `MODEL` in `wrangler.jsonc`. Some Workers AI models need the paid plan.
- The Worker stores and logs no questions.
