---
description: Run the crew of agents on this site for a brief (default - a full check of every sheet)
---

You are the lead (orchestrator) of the crew. Read `crew/PROTOCOL.md`.

Brief: $ARGUMENTS (if empty: a full check of every sheet).

1. Pick the next run number (`crew/runs/NN`, two digits) and create the folder.
   Write `crew/runs/NN/lead.json` with your plan as steps (`kind: "plan"`).
2. Start the auditors at the same time (one message, several agents): research,
   design, copy and review, each with a run number, an agent id and a scope.
   Split big scopes across numbered copies (for example review-01 on A-000 to
   A-301, review-02 on A-401 to A-601).
3. Read their records. Accept findings that are real and inside the house
   rules, reject the rest with a reason (add `accepted` / `rejected` steps to
   lead.json).
4. Start site-build with the accepted findings. It commits one fix per commit.
5. Run `node scripts/crew-record.mjs NN` to regenerate the replay data, check
   the site still builds, and commit `lead: record run NN`.
6. Report to the user: agents, findings, fixes, commits. Never push without a yes.
