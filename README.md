### Jason Belmana · AI Engineer

I built most of the AI features in LendMatrix, lending software with paying customers. I also build evals and guardrails for coding agents. I'm looking for a remote AI Engineer role in the US.

**LendMatrix.** I co-founded it and I'm its architect. It's software that merchant cash advance lenders use to run their deals, from application to collections. By git blame, about 70% of the code is mine (early Dec 2026). I onboarded a second engineer in April 2026, who now co-owns it, and a third in November, and between them they've shipped most of the commits since.

My AI work there: the AI underwriting report, which grades a deal from the merchant's bank statements with a risk score and its reasons; DealBot, a chat assistant that only shows each user what their role allows; and AI budgets and usage tracking for each lender. The code is private.

**In public:**

- [closeout-truth](https://github.com/jbelmana/closeout-truth) read Claude Code transcripts, pulled out claims like "merged #42" and checked each one against git and GitHub. Its first real run came in well short of 100%. Every suspect claim was a commit the agent never pushed.
- [harness-health](https://github.com/jbelmana/harness-health) watched my agent setup with 11 check modules and 29 test files. A check that inspected zero items failed. Four times, a checker had reported green while inspecting nothing; one run couldn't even read the repos it was auditing.
- [agentic-harness-patterns](https://github.com/jbelmana/agentic-harness-patterns) has the hook that blocks a write that would take a code file over 200 lines, plus a relay, since retired, that handed work to a fresh session when context filled up.
- [agent-evals](https://github.com/jbelmana/agent-evals) is the eval harness I use on my agent setup: 11 small tasks, one bash runner, scored with text search and git. I run it by hand. Every recorded run has passed, so it hasn't caught a regression yet.

I retired the first two in November 2026 when I rebuilt my agent setup. Both repos are archived, and the code is still there to read.

The model routing I use is still in a private repo. So is about 99% of my contribution graph.

I also write software for a physical therapy clinic, including a monthly close that can be re-run without posting anything twice.

TypeScript · Node.js · Python · Claude API · Postgres/Prisma · BullMQ · Temporal · GitHub Actions

[Case studies](https://jbelmana.github.io) · [LinkedIn](https://www.linkedin.com/in/jbelmana)
