# Claude Code — Changelog Drafter Example

## Invocation (report + draft, L1)

```bash
/loop 1d $changelog-scan + $draft-release-notes — write RELEASE_NOTES_DRAFT.md and update changelog-drafter-state.md. Human approves before any publish or tag.
```

## What the loop should maintain

- `changelog-drafter-state.md` (or copy the example from the starter)
- `RELEASE_NOTES_DRAFT.md` (overwritten or versioned each run)
- Links in state back to the source PRs/commits

## Week 1 Goals

- Get the scan + draft reliable.
- Human reads every draft and gives feedback on voice / missed items.
- Tune the scan skill to ignore noise (bots, pure deps, internal-only changes).

After week 1 you can move to L2: the loop can propose a small PR that adds the approved draft to CHANGELOG.md (still with human approval to merge).

## Starter

[ starters/changelog-drafter](../../starters/changelog-drafter/)

## References

- [patterns/changelog-drafter.md](../../patterns/changelog-drafter.md)