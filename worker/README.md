# Assistant Worker

Answers free questions with a Workers AI model on Cloudflare's free plan. Until it is deployed, the site uses its prepared answers.

## Set up

1. Create a free account at [cloudflare.com](https://www.cloudflare.com). Stay on the Workers **Free** plan, so that going over the daily allowance gives an error and never a bill.
2. From this folder, sign in and deploy:

   ```bash
   cd worker
   npx wrangler@4 login
   npx wrangler@4 deploy
   ```

   The last lines show the address, like `https://portfolio-assistant.your-name.workers.dev`.
3. Score it before visitors see it. From the project's main folder:

   ```bash
   ASSISTANT_URL=https://portfolio-assistant.your-name.workers.dev npm run eval
   ```

   In PowerShell: `$env:ASSISTANT_URL="https://..."; npm run eval`
4. On GitHub, open the repository's **Settings > Secrets and variables > Actions > Variables** and add `ASSISTANT_URL` with that address. Run the deploy workflow again.

Deploy the Worker again whenever `profile.ts` changes, because its facts are bundled in.

## What keeps it honest

- The model sees only the facts in `src/assistant/knowledge.ts` and must cite the ones it used. No valid source, no answer.
- Any figure that is not in those facts blocks the answer. This does not catch a real figure used for the wrong project, which is what the eval is for.

## Limits

- 8 questions a minute per visitor, 300 characters each. Only the site's own address is accepted, though a script can fake that. The worst case is that the day's free allowance runs out and the site goes back to prepared answers.
- To change the model, edit `MODEL` in `wrangler.jsonc`. Some Workers AI models need the paid plan.
- The Worker stores and logs no questions.
