---
id: rules
title: Rules
group: Repo tooling
order: 3
covers:
  - claude:add-rule
  - claude:fix-rules
  - route:/rules
  - route:/rules/payload
screenshots:
  - file: rules-page.png
    alt: The Rules page with the session instructions card, and its rule scopes filtered to the rules matching component*
    route: /rules
    setup:
      - assist:
          [
            rules,
            add,
            Keep each component in its own file named after it,
            --title,
            One component per file,
          ]
      - assist:
          [
            rules,
            add,
            Use the design tokens for colours and spacing,
            --title,
            Design tokens only,
          ]
      - assist:
          [
            rules,
            add,
            Write user-facing copy in sentence case,
            --title,
            Sentence case,
          ]
      - assist:
          [
            rules,
            add,
            Give the URL when sending someone to a page,
            --title,
            Show location URLs,
            --user,
          ]
    waitFor: text=Session instructions
    actions:
      - click: "nav[aria-label='Rule scopes'] >> text=CLAUDE.md"
      - click: "[aria-label='Filter rules']"
      - type: component*
    viewport:
      width: 1280
      height: 640
  - file: rules-add.png
    alt: The Add rule box open on a repo's CLAUDE.md scope, with a note to send to the selected session
    route: /rules
    setup:
      - assist:
          [
            rules,
            add,
            Keep each component in its own file named after it,
            --title,
            One component per file,
          ]
    waitFor: text=Session instructions
    actions:
      - click: "nav[aria-label='Rule scopes'] >> text=CLAUDE.md"
      - click: "text=+ Add rule"
      - type: Name test files after the module they cover
    viewport:
      width: 1280
      height: 640
  - file: rules-payload.png
    alt: The session instructions payload for a repo, with its character count, Copy and Suggest shortening
    route: /rules/payload
    setup:
      - assist:
          [
            rules,
            add,
            Keep each component in its own file named after it,
            --title,
            One component per file,
          ]
    waitFor: text=Session instructions payload
    viewport:
      width: 1280
      height: 640
---

Rules are a repo's written conventions, kept in its `CLAUDE.md` files where agents read them. Written in the form assist reads, they can be cited from a review comment, so a reviewer can point at the rule a change breaks rather than explaining it again.

## Writing rules

assist reads the `## Rules` section of each `CLAUDE.md`, with one rule per bullet:

```markdown
## Rules

- **R1** — **Keep it tight** — Keep each section under 30 lines
- **R2** — **No implicit documentation** — State only what the reader could not infer
```

Each rule has a code, unique across the repo, a short title and the rule itself. A rule applies to files in its `CLAUDE.md`'s directory and below, so a `docs/CLAUDE.md` holds rules for the docs alone.

## Adding a rule

Run `/add-rule` with what the rule should say, optionally followed by a flag:

| Flag             | The rule goes                                                                        |
| ---------------- | ------------------------------------------------------------------------------------ |
| none             | Where the agent judges it fits, usually the `CLAUDE.md` nearest the files it's about |
| `--scope <path>` | To that `CLAUDE.md`                                                                  |
| `--user`         | To every repo, on every node                                                         |
| `--node`         | To every repo, on this node only                                                     |
| `--repo`         | To this repo, on every node                                                          |

A rule meant for a few named repos, such as "the API repos", becomes a [shared rule](../cli-rules/#shared-rules) that reaches only those repos. `/add-rule` also changes or deletes a shared rule, or adds or removes its repos.

In a web session the rule opens in the [preview pane](../sessions-preview-panes/) with its title, text and where it will land, and nothing is written until you approve it. Reject it with comments and the agent rewords it and asks again.

In the [diff](../sessions-diff/#commenting) and [preview panes](../sessions-preview-panes/), **Add rule** in the comment box runs `/add-rule` with your note and the selected text. The agent adds the rule, then fixes the selected text so it follows it.

## Citing a rule

In the same comment box, **Cite a broken rule** lists the rules that apply to the file. Pick one and the agent fixes the selected text so it follows that rule.

## Converting existing rules

When a repo's conventions are already in its `CLAUDE.md` files but as prose, numbered lists or under another heading, run `/fix-rules [directory]`. The agent moves each convention into its file's `## Rules` section in the form above, keeping its wording, and reports anything it left alone.

## The Rules page

The :icon[AccountBalanceOutlined] **Rules** button in the toolbar opens every rule that applies in the selected repo, grouped by where it lives: the repo's `CLAUDE.md` files, then the rules that reach every repo. Type in **Filter rules** to show only the rules matching it, using `*` and `?` as wildcards; :kbd[Esc] clears it.

::screenshot{file="rules-page.png"}

- **+ Add rule** on a scope opens a box for what agents should do or stop doing. **Send** asks the session you have selected to add it to that scope as a rule, which you then approve in its preview pane.
- **Move** sends a rule to another scope, and **Delete** removes it. Each change waits under **Awaiting approval** until you **Approve** or **Reject** it.
  ::screenshot{file="rules-add.png"}

- Select text in a rule and type a note to send it to the session you have selected, for example to have the agent reword the rule.

## Session instructions

The **Session instructions** card on the Rules page counts the characters of instructions each session in the repo starts with, split into those shipped by assist and your rules, against Claude Code's 10,000-character limit for them. Past the limit, sessions see only the start.

- **View full payload** shows the instructions as sessions get them, with **Copy**.
- **Suggest shortening** starts a session in the repo that proposes shorter wording for your rules.

::screenshot{file="rules-payload.png"}

To see the rules that apply to a path from the command line, see [assist rules](../cli-rules/).
