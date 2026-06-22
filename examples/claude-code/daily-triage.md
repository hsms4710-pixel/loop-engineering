# Daily Triage — Claude Code

Same pattern as Grok; different scheduling primitives.

## Report-Only (Week 1)

```bash
/loop 1d Run $loop-triage. Read STATE.md. Merge findings into High Priority and Watch List. Update Last run. Do not edit code.
```

## With Small Auto-Fixes (Week 3+)

```bash
/loop 1d Run $loop-triage. For high-priority items that are single-file bugfixes: spawn implementer in worktree, then verifier agent. Update STATE.md. Escalate ambiguous items.
```

## Skills Setup

Copy from `templates/SKILL.md.loop-triage` to `.claude/skills/loop-triage/SKILL.md` (or project skills path per your Claude Code version).

## Sub-agents

Create `.claude/agents/loop-verifier.md` from `templates/SKILL.md.verifier` frontmatter + body.

Use `isolation: worktree` when spawning implementer tasks.

## Goal Mode Alternative

For a one-shot "get main green" session:

```bash
/goal All tests on main pass and lint is clean
```

`/goal` uses a fresh model to check the stop condition — maker/checker at the goal layer.

## Supporting Files You Should Have

- `STATE.md` in the repo root (committed or in a shared location)
- The `loop-triage` skill installed (copy from `templates/SKILL.md.loop-triage`)
- A `minimal-fix` skill (or equivalent instructions)
- Reviewer persona / sub-agent definition
- MCP connectors configured for your issue tracker and/or GitHub (optional but powerful)

## Typical STATE.md Shape

```markdown
# Loop State — Project X

Last run: 2026-06-09 08:15 UTC

## High Priority (loop is acting or waiting on human)
- [ ] #1241 — flaky test in auth flow (CI red on main)
  Loop action: Opened worktree `fix/flaky-auth-test-1241`. Minimal fix proposed. Reviewer sub-agent approved. Waiting for human to review PR.
- [ ] Linear ticket ENG-987 — "Add rate limiting to new endpoint"
  Loop action: None yet (needs design discussion). Flagged for human.

## Watch List
- PR #1238 has been open 4 days with no activity.

## Recent Noise (ignored this run)
- Dependabot PRs (handled by separate automation)
- 3 low-severity lint warnings on experimental branch
```

## Tips for This Loop in Claude Code

- Use `isolation: worktree` when spawning implementer tasks (already shown above).
- Make the verifier sub-agent use a different model (e.g., opus for review) for better checker quality.
- After the loop runs, read `STATE.md` yourself the first few times so you can refine the triage skill and the hand-off criteria.
- Claude Code's `/loop` command supports cron-style scheduling: `/loop 1d`, `/loop 2h`, etc.

## Evolution Path

1. Start with pure reporting (just append to STATE.md).
2. Add "act on obvious small wins" (single-file bugfixes, typos, obvious logic errors).
3. Add connectors that actually open PRs and comment on tickets.
4. Add self-cleanup logic (the loop deletes its own scheduler entry when there is nothing left to watch).

This pattern is deliberately boring. Boring loops that run reliably are the ones that actually save time.

## References

- Boris Cherny: `/loop 30m /slack-feedback`, daily triage automations
- [primitives-matrix.md](../../docs/primitives-matrix.md)