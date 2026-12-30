---
id: cli-reddit-images
title: assist reddit-images
group: CLI
order: 37
covers:
  - cli:reddit-images read
  - cli:reddit-images status
  - cli:reddit-images view
  - cli:reddit-images resume
---

`assist reddit-images` collects full-quality images from public r/whatthefrockk posts and keeps them in `~/.assist/reddit-images`. It collects through the [agent browser](../cli-extension/#assist-browser), signed out of Reddit, so start that first with `assist browser open`.

## Commands

- `assist reddit-images read` prints the path of a stored image you haven't been given yet, collecting more when there are too few, at most 50 a day. `--count <n>` asks for more than one, `--min-size <pixels>` sets the shortest side to accept instead of 800, and `--json` adds each image's size, source and post.
- `assist reddit-images status` shows how many images are stored, how many you haven't been given yet, today's downloads, and whether Reddit has blocked collection.
- `assist reddit-images view` serves a gallery of the stored images and prints its link, until you press **Ctrl+C**. With Tailscale running, your other devices can open it too.
- `assist reddit-images resume` starts collecting again after a block.
