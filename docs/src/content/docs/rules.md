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
    alt: Rules open beside a session, with the session instructions card above the rules reaching its repo, grouped by where they live
    route: /sessions
    scene: previews
    setup:
      - sql: >-
          INSERT INTO user_config (id, config) VALUES (1,
          '{"sharedRules":[{"title":"Testing as different roles","text":"Sign in with the seeded admin and customer accounts, each in its own browser profile.","repos":["github.com/staff0rd/sandbox","github.com/example/api"]}]}')
          ON CONFLICT (id) DO UPDATE SET config = excluded.config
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
            Give the URL when sending someone to a page,
            --title,
            Show location URLs,
            --user,
          ]
    waitFor: text=Dark mode toggle
    actions:
      - click: text=Dark mode toggle
      - click: "[aria-label^='Rules']"
    viewport:
      width: 1440
      height: 860
  - file: rules-payload.png
    alt: The session instructions payload for a repo, with the characters loaded, Copy and Suggest shortening
    route: /rules/payload
    scene: previews
    setup:
      - sql: >-
          INSERT INTO user_config (id, config) VALUES (1,
          '{"sharedRules":[{"title":"Testing as different roles","text":"Sign in with the seeded admin and customer accounts, each in its own browser profile.","repos":["github.com/staff0rd/sandbox","github.com/example/api"]}]}')
          ON CONFLICT (id) DO UPDATE SET config = excluded.config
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
            Give the URL when sending someone to a page,
            --title,
            Show location URLs,
            --user,
          ]
    waitFor: text=Session instructions payload
    actions:
      - click: "[aria-label='Fill the window with Rules']"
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

The :icon[AccountBalanceOutlined] **Rules** button in the toolbar opens every rule that reaches the selected session's repo, grouped by where it lives. Select another session to see the rules for its repo.

::screenshot{file="rules-page.png"}

- Open a rule to read it. Under **Chosen repos**, a [shared rule](../cli-rules/#shared-rules) also lists each repo it applies to.
- **Collapse all** and **Expand all** fold or open every group and rule at once.
- Type in **Filter rules** to show only the rules matching it, using `*` and `?` as wildcards; :kbd[Esc] clears it.
- **Move** sends a rule to another group, and **Delete** removes it. Each change waits under **Awaiting approval** until you **Approve** or **Reject** it, as do changes an agent proposes.
- Select text in a rule and type a note to send it to the session, for example to have the agent reword the rule or add a repo to it.

## Session instructions

The **Session instructions** card at the top of the Rules page counts the characters of instructions each session in the repo starts with, split into those shipped by assist, your rules and shared rules.

- **View full payload** shows the instructions as sessions get them, with **Copy**.
- **Suggest shortening** starts a session in the repo that proposes shorter wording for your rules. On Claude it first looks for rules that are out of date or contradict each other, and proposes fixing or deleting those.

::screenshot{file="rules-payload.png"}

To see the rules that apply to a path from the command line, see [assist rules](../cli-rules/).
