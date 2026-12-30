---
id: browser-extension
title: Browser extension
group: Integrations
order: 9
covers:
  - claude:extension
  - config:extension.redirects
screenshots:
  - file: browser-extension-comment-popover.png
    alt: The assist popover open beside a pull request comment, with an instructions field and Prompt, Draft and Bug buttons
    url: https://github.com/staff0rd/sandbox/pull/12
    actions:
      - click: "a[href*='#issuecomment-'] + [data-assist-send]"
      - type: Add an example under Usage
    crop:
      - "[id^='issuecomment-']:visible"
      - "textarea:visible"
      - "text=/Esc to/ >> visible=true"
    cropPadding: 16
  - file: browser-extension-review-menu.png
    alt: The assist button's menu on a GitHub pull request, with Ask about this PR above review modes, options and pull request actions
    url: https://github.com/staff0rd/sandbox/pull/12
    actions:
      - script: show-header-actions
      - click: ".assist-send--header[data-assist-send]"
    crop:
      - "h1:visible"
      - "[role='menu']:visible"
    cropPadding: 16
  - file: browser-extension-criteria.png
    alt: An issue description's acceptance criteria shown as an editable outline, with a chevron on the criterion that has sub-criteria, Collapse all above the rows and Edit markdown in the editor toolbar
    url: https://github.com/staff0rd/sandbox/issues/8
    actions:
      - script: issue-editor
    crop: "[data-testid='capture-issue-editor']"
  - file: browser-extension-options.png
    alt: The extension's options page, with a site allowed to run scripts for 1 hour and its End now button
    extensionPage: options.html
    scriptAllowances:
      staging.example.com: 45
    viewport:
      width: 720
      height: 900
  - file: browser-extension-menu.png
    alt: The dashboard menu's Firefox extension item, showing the installed version and a newer local build to install
    route: /sessions
    setup:
      - apiStub:
          path: /api/updates
          json:
            nodeName: laptop
            installDir: /home/sandbox/.assist
            running: 0.1412.2
            built: 0.1412.2
            restart: []
            daemonReachable: true
            loop: { phase: "off", since: "{{ago:2h}}" }
            history: []
            extension:
              connected: 0.1412.1.3
              latest: 0.1412.2.1
              installLink: http://localhost:3100/extension/assist-extension.xpi
              behind: true
    waitFor: "[aria-label='Open menu']"
    actions:
      - click: "[aria-label='Open menu']"
    crop: "[role='menuitem']:has-text('Firefox extension')"
    cropPadding: 12
  - file: browser-extension-grant.png
    alt: The window asking to let assist act on amazon.com, with Deny and Allow amazon.com buttons
    extensionPage: grant.html?domain=amazon.com&id=capture
    viewport:
      width: 460
      height: 420
  - file: browser-extension-link-status.png
    alt: A pull request comment whose issue and pull request links each show their state icon and colour, with project board statuses beside two open issues
    url: https://github.com/staff0rd/sandbox/pull/12
    actions:
      - script: link-status
    crop: "[data-capture-link-status]"
    cropPadding: 16
  - file: browser-extension-gmail.png
    alt: The assist popover on a Gmail message, with its repo picker and Prompt, Draft, Bug and Copy link buttons
    gmailPage: message
    viewport:
      width: 900
      height: 300
    waitFor: "[data-assist-send]"
    actions:
      - click: "[data-assist-send]"
---

The assist extension for Firefox starts sessions from GitHub, Azure DevOps and Gmail pages and edits acceptance criteria in GitHub issues.

## Installing

The extension runs unsigned in [Firefox Developer Edition](https://www.mozilla.org/firefox/developer/), installed from the build assist packs on your machine each time it updates.

:::caution
Agents can run scripts you approve on a page through the extension (see [`assist browser run`](../cli-extension/#assist-browser)). That is remote code execution, which Mozilla's add-on policies don't allow, so the extension can't be signed for release Firefox. Developer Edition lets it run unsigned.
:::

On macOS or native Windows, with Firefox closed, run:

```bash
assist extension firefox setup
```

It lists your Firefox profiles. To keep your bookmarks, logins and open tabs, make Developer Edition open one of them; release Firefox can't open that profile afterwards:

```bash
assist extension firefox setup --profile default-release
```

Start Developer Edition and the extension is installed. When assist has packed a newer build, **Install** on the extension's options page, opened by the assist button in Firefox's toolbar, or **Firefox extension** in the dashboard's menu installs it in place, without restarting Firefox.

::screenshot{file="browser-extension-options.png"}

::screenshot{file="browser-extension-menu.png"}

`/extension` gives a link to the last signed build instead.

It sends to the web server at `http://localhost:3100`. If yours runs elsewhere, change it on the options page.

## Sending from GitHub

The extension adds an **assist** button beside each comment and review on a pull request or issue, and to the issue's header. Click it, optionally type instructions, then pick:

| Button | Does                                                                                                  |
| ------ | ----------------------------------------------------------------------------------------------------- |
| Prompt | Starts a session in your clone of the repo, with the link and your instructions. **Enter** picks this |
| Draft  | [Drafts a backlog item](../backlog-writing/) from the link and your instructions                      |
| Bug    | Files a backlog bug from the link and your instructions                                               |

::screenshot{file="browser-extension-comment-popover.png"}

The repo must be cloned under `clone.baseDir`.

On a pull request, the header button opens the dashboard's [Review menu](../sessions-pr-review/#choosing-a-review), with **Ask about this PR** to prompt about it without checking it out.

::screenshot{file="browser-extension-review-menu.png"}

On an Azure DevOps pull request it offers **Ask about this PR**, **Checkout** and **Address Comments**, which need the Azure CLI with its `azure-devops` extension, logged in with `az login`.

## Issue and pull request status

On GitHub, links to issues and pull requests in comments and descriptions show the item's state, such as open, merged or closed as not planned, with GitHub's icon and colour. An open issue on a project board also shows its board status; hover it for the board's name. The states come through the assist web server, so it must be running and `gh` logged in to an account that can read those repos. Board statuses need its project scope too:

```bash
gh auth refresh -h github.com -s read:project
```

::screenshot{file="browser-extension-link-status.png"}

## Sending from Gmail

Each open message in Gmail gets an **assist** button beside its date. It opens the same popover, with a repo picker listing your clones under `clone.baseDir`; the session starts in the clone you pick, with a link to the message. The picker remembers your last pick.

**Copy link**, or :kbd[Mod+C] before you type any instructions, copies a link to the message instead, without picking a repo.

::screenshot{file="browser-extension-gmail.png"}

If Gmail shows no button after an update, grant the extension access to `mail.google.com` on **about:addons** → **assist** → **Permissions**.

## Working on issues in another repo

If a repo's issues are worked on in a different repo, map one to the other, and sessions from that repo's issues open in your clone of the other:

```bash
assist config set extension.redirects.acme/roadmap acme/web
```

Pull request reviews always open in the pull request's own repo.

## Letting agents use a site

Agents can read and use the pages open in Firefox with [`assist browser`](../cli-extension/#assist-browser): GitHub, Azure DevOps and local pages straight away, and any other https site once you allow it. The first time an agent reaches for a site, a window asks you to allow assist on that domain and its subdomains. Press **Allow** with the domain's name, then confirm in Firefox's prompt, and agents can read, click, type and navigate there without asking again, signed in as you.

::screenshot{file="browser-extension-grant.png"}

The extension's options page lists the sites you've allowed; **Remove** takes one away, and the next request asks again.

When an agent wants to run a script on a page, **Run** runs that script only. **Allow for 1 hour** also runs later scripts on that exact host without asking, until the hour is up. **End now**, beside the host on the options page, stops it sooner.

## Acceptance criteria

When you edit an issue's description, or write a new one, the editor's toolbar gains **Outline criteria**. Press it to edit the acceptance criteria as an outline of rows, then save the issue as usual. **Edit markdown** goes back to the text.

::screenshot{file="browser-extension-criteria.png"}

Collapsing hides a criterion's sub-criteria while you work on the rest; it never changes the text you save.

- The chevron beside a criterion with sub-criteria collapses or expands it, and :kbd[Ctrl+ArrowUp] and :kbd[Ctrl+ArrowDown] do the same for the focused row. A collapsed criterion shows how many rows it hides; click the count to expand it.
- **Collapse all** folds the outline back to its top-level criteria, and **Expand all** opens every one again.
