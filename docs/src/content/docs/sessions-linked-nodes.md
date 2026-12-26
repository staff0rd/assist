---
id: sessions-linked-nodes
title: Linked nodes
group: Sessions
order: 10
covers:
  - config:sessions.nodeName
  - config:sessions.tailscaleServe
  - config:sessions.linkVersionCheck
  - config:sessions.node
screenshots:
  - file: sessions-add-node.png
    alt: The Add node dialog on the Nodes page, with another node's web server URL entered
    route: /nodes
    waitFor: text=Add node
    viewport:
      width: 1280
      height: 560
    actions:
      - click: "button:has-text('Add node')"
      - type: https://desktop.tail1234.ts.net:3100
  - file: sessions-machine-picker.png
    alt: The node picker listing this node and a linked one, with a session from the linked node in the sidebar
    route: /sessions
    scene: linked
    waitFor: text=Rate limit public API
    viewport:
      width: 1280
      height: 560
    actions:
      - click: "[aria-label='Node']"
  - file: sessions-pinned-node.png
    alt: The New session dialog for a repo pinned to a linked node, with only that node offered under Node
    route: /sessions
    scene: linked
    setup:
      - assist: [config, set, sessions.node, desktop, --repo]
    waitFor: text=Rate limit public API
    viewport:
      width: 1280
      height: 720
    actions:
      - click: "[aria-label='New session']"
      - click: "[role='dialog'] [aria-label='Mode'] >> text=prompt"
    crop: "[role='dialog']"
  - file: sessions-transfer.png
    alt: The Transfer menu on a backlog run's top bar, listing a linked node and the directory the run will continue in
    route: /sessions
    scene: backlog
    setup:
      - peer: desktop
      - assistSession: [backlog, run, a1]
    waitFor: text=Dark mode toggle
    viewport:
      width: 1440
      height: 480
    actions:
      - click: text=Dark mode toggle
      - click: "button:has-text('Transfer')"
    highlight:
      - "button:has-text('Transfer')"
---

Each assist install is a node, with its own daemon, web server, sessions and repos. When one node links to another, its dashboard shows the other node's sessions alongside its own, and you can start, watch and drive sessions on either node from one browser tab.

A link works in one direction. To see both nodes from either node's dashboard, link each one to the other.

## Adding and removing nodes

Link and unlink nodes from the [Nodes page](../updating/#the-nodes-page). Press **Add node**, enter the other node's **Web server URL**, the address you open its dashboard at, and press **Check**. Once it shows the node's name and version, press **Link** to link it. To unlink a node, pick **Remove node…** from its row's **⋯** menu.

::screenshot{file="sessions-add-node.png"}

## Naming a node

A node's name labels its sessions on every node that links to it. It defaults to the hostname, with `-wsl` added under WSL. To change it:

```bash
assist config set sessions.nodeName laptop
```

A link must use the peer's node name, so if you rename a node, re-link it on every node that links to it.

## Picking a node

Once a link exists, the toolbar shows a node picker. The node you pick is the one the toolbar's PR and run menus, the history list, and views like Backlog and Config work against. Each entry shows the link's state, the peer's version and a **behind** chip when that node runs an older assist.

::screenshot{file="sessions-machine-picker.png"}

The New session dialog's **Node** choice picks where the session runs. Cards for sessions on a linked node carry a badge naming that node, such as :badge[node]. To move a backlog run or a prompt session that started on the wrong node, use **Transfer** on its [top bar](../sessions-session-area/#the-top-bar) and pick a node that has the repo; each node shows the directory the session will continue in. A prompt session carries its conversation with it and picks up where it left off.

::screenshot{file="sessions-transfer.png"}

A transfer that is waiting its turn shows a banner on the session with **Cancel transfer**. One that fails shows the error with **Retry** and **Dismiss**.

### Pinning a repo to a node

Some repos only run on one node, such as an iOS app that needs the Mac. Pin the repo's sessions to that node, and every session for it starts in that node's own clone, whichever node you started it from, including backlog runs. The New session dialog offers only the pinned node:

```bash
assist config set sessions.node mac
```

::screenshot{file="sessions-pinned-node.png"}

## Restarting and updating a linked node

With a linked node picked, the dashboard menu's **Restart** and **Update assist** items act on that node, and its row on the [Nodes page](../updating/#the-nodes-page) has the same actions.

## Linking over Tailscale

To link nodes over Tailscale, turn on MagicDNS and HTTPS certificates in your tailnet's admin console. Each web server then makes its port available on the tailnet when it starts. To keep a node off the tailnet:

```bash
assist config set sessions.tailscaleServe false
```

## Mismatched versions

When two linked nodes' assist versions are too far apart to talk to each other, the link stays blocked until you update the older one. To connect anyway, set `warn`. To skip the check entirely, set `off`:

```bash
assist config set sessions.linkVersionCheck warn
```
