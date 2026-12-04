---
description: Wrap up this session with a structured verdict
allowed_args: "[expectations]"
---

Decide whether anything in this session is still outstanding, then report exactly one verdict. The verdict closes the session or leaves its leftovers on the dashboard card.

## Step 1: Read the expectations

If `$ARGUMENTS` is non-empty, it is the user's expectations for this wrap-up (e.g. "commit everything to main, no PRs"). Apply them:

- Do the work they ask for. If they say to commit, commit. If they say no PRs, don't raise one.
- Do **not** do work they don't ask for. Without expectations, only inspect and report; change nothing.
- Anything the expectations ask for that you can't finish is a leftover.

## Step 2: Look for anything outstanding

Check both sources:

1. **The conversation.** Did the last task run to completion? Is anything waiting on the user, such as an unanswered question, a choice you offered, or a change you asked them to test or approve?
2. **The working tree.** Run `git status --porcelain` and `git log @{u}..HEAD --oneline` (skip the second if there is no upstream). Uncommitted changes and unpushed commits are leftovers unless the expectations say to leave them.

Anything you would mention as outstanding is a leftover, however small: an uncommitted file, an unpushed commit, a stale local draft, an unanswered question, a follow-up you'd suggest. You cannot say the session is done and also name something left.

## Step 3: Report exactly one verdict

Finish by running exactly one of these commands. Run nothing after it.

If nothing is left:

```
assist sessions wrap-up done
```

This closes the session, so tell the user it is closing before you run it.

If anything is left, pass each item as its own `--item`, written as one short line the user can act on from the dashboard card:

```
assist sessions wrap-up leftovers --item '<first leftover>' --item '<second leftover>'
```

Use single quotes to avoid shell escaping issues. The session stays open and its card lists the items.

If the verdict command fails or reports there is no daemon-managed session, relay its message in one line.
