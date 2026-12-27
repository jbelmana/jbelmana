### Jason Belmana · AI Engineer

I build LLM pipelines and the tooling that checks what coding agents tell me. I'm looking for a remote AI Engineer role in the US.

**LendMatrix.** I co-founded it and I'm its architect. It's software that merchant cash advance lenders use to run their deals, and it has paying customers. By git blame, about 70% of the code running today is mine (Dec 2026), and for the first six months it was mostly me. A second engineer joined in April 2026 and has written most of the commits since, so we co-own it now.

The LLM pipeline does document extraction and underwriting scoring through Anthropic tool-use schemas, with per-tenant rate limits and a test suite for AI spend. The code is private; I'm happy to walk through it.

**In public:**

- [closeout-truth](https://github.com/jbelmana/closeout-truth) read Claude Code transcripts, pulled out claims like "merged #42" and checked each one against git and GitHub. Its first real run came in well short of 100%. Every suspect claim was a commit the agent never pushed.
- [harness-health](https://github.com/jbelmana/harness-health) watched my agent setup with 11 check modules and 29 test files. A check that inspected zero items failed. Four times, a checker had reported green while inspecting nothing; one run couldn't even read the repos it was auditing.
- [agentic-harness-patterns](https://github.com/jbelmana/agentic-harness-patterns) has the hook that blocks any file write over 200 lines before it lands, plus the relay that hands work to a fresh session when context fills up.
- [agent-evals](https://github.com/jbelmana/agent-evals) is the eval harness I use on my agent setup: 11 golden tasks, one bash runner, scored with grep. Every recorded run has passed, so it shows the method, not a caught regression.

I retired the first two in November 2026 when I rebuilt my agent setup. Both repos are archived, and the code is still there to read.

The model routing I use is still in a private repo. So is about 99% of my contribution graph.

Since 2014 I've also done the medical billing and the monthly books at a physical therapy clinic. I automated that close so a re-run can't double-post anything, and I check agent work the same way.

TypeScript · Node.js · Claude API · MCP integrations · Postgres/Prisma · BullMQ · GitHub Actions

[Case studies](https://jbelmana.github.io) · [LinkedIn](https://www.linkedin.com/in/jasonbelmana)
