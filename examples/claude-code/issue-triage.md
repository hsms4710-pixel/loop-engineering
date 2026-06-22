# Issue Triage — Claude Code

Same pattern as Grok; uses `$issue-triage` skill invocation and Claude Code scheduling.

## Report-Only (Week 1)

```bash
/loop 2h $issue-triage — read issue-triage-state.md first. Scan open issues since last run. Update state with Top 5, suggested labels, and needs-human bucket. Propose only — do not apply labels or close issues. Escalate auth, payments, and security items.
```

## Skills Setup

Scaffold or copy the skill:

```bash
npx @cobusgreyling/loop-init . --pattern issue-triage --tool claude
# Or manually:
mkdir -p .claude/skills/issue-triage
cp templates/SKILL.md.issue-triage .claude/skills/issue-triage/SKILL.md
```

Add verifier for L2 graduation:

```bash
cp templates/SKILL.md.verifier .claude/agents/loop-verifier.md
```

## State File

`issue-triage-state.md` at repo root — same schema as [patterns/issue-triage.md](../../patterns/issue-triage.md).

Scaffold:

```bash
npx @cobusgreyling/loop-init . --pattern issue-triage --tool claude --dry-run
```

## Allowlisted Labels (L2 only, week 3+)

After 10 stable L1 runs, enable auto-apply for:

- `area:*` (component labels)
- `needs-repro`, `needs-info`
- `duplicate?` (comment only, never auto-close)

Human gate remains on: `P0`, `P1`, `security`, `breaking-change`.

## Pairing with Daily Triage

Issue Triage runs more frequently (2h–1d) and produces a clean queue. Daily Triage (1d) reads `issue-triage-state.md` and merges the top items into `STATE.md` High Priority.

```bash
/loop 1d $loop-triage — read STATE.md and issue-triage-state.md. Merge top issue-triage items into High Priority. Report only week one.
```

## GitHub Action Fallback

For event-driven triage on new issues, see [examples/github-actions/issue-triage.yml](../github-actions/issue-triage.yml).

## Evolution Path

1. **L1 (weeks 1–2):** Propose labels and priority only; human applies manually.
2. **L2 (week 3+):** Auto-apply allowlisted labels (`area:*`, `needs-repro`) after verifier passes.
3. **Never unattended:** P0/P1 on auth, payments, security, or public API — human only.

## References

- [patterns/issue-triage.md](../../patterns/issue-triage.md)
- [docs/primitives-matrix.md](../../docs/primitives-matrix.md)
- [stories/daily-triage-report-only.md](../../stories/daily-triage-report-only.md)