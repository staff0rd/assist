---
id: cli-extension
title: assist extension and netcap
group: CLI
order: 30
covers:
  - cli:extension
  - cli:extension firefox setup
  - cli:browser status
  - cli:browser open
  - cli:browser upload
  - cli:browser signin
  - cli:browser logins list
  - cli:browser logins remove
  - config:browser.logins
  - config:browser.opPath
  - config:browser.agentProfile
  - config:browser.firefoxPath
  - cli:browser snapshot
  - cli:browser inspect
  - cli:browser run
  - cli:browser console
  - cli:browser read
  - cli:browser find
  - cli:browser screenshot
  - cli:browser click
  - cli:browser type
  - cli:browser navigate
  - cli:browser tabs
  - cli:netcap
  - cli:netcap extract-linkedin-posts
---

See [Browser extension](../browser-extension/) for installing and using the assist extension.

## assist extension

- `assist extension` prints the folder to load the extension from unpacked: in Chrome with **Load unpacked** on `chrome://extensions`, or in Firefox with **Load Temporary Add-on** on `about:debugging`, picking its `manifest.json`. On WSL it copies the extension to `C:\tools\extension` and prints that path. Outside WSL it also packs the Firefox build into `~/.assist/extension/assist-extension.xpi`, as `assist update` does.
- `assist extension firefox setup` sets up [Firefox Developer Edition](../browser-extension/#installing) to install that build with signature checks turned off, packing it first if it is missing, and lists your Firefox profiles. `--profile <name>` makes Developer Edition open that existing profile by default, backing up `profiles.ini` and `installs.ini` first; release Firefox can no longer open the profile after that. Run it on macOS or native Windows, with Firefox closed.
- `assist extension --url` prints the download link of the latest signed Firefox build.
- `assist extension --sign` signs the extension with your Mozilla add-ons API key, in `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`, and prints the `.xpi` to install.

## assist browser

With the assist web server running and the extension installed, `assist browser` reads the tab you have open in the browser, on GitHub, Azure DevOps or a local docs preview. `read`, `find`, `screenshot`, `click`, `type` and `navigate` also work on any https site you [allow](../browser-extension/#letting-agents-use-a-site), so an agent can use the site as you would.

- `assist browser open` starts the Firefox profile kept for agents, creating it if it is missing, and waits for its extension to connect.
- `assist browser status` prints the extension's version, the tab's URL and whether the extension is active on that tab. If it is not, reload the tab.
- `assist browser snapshot` saves the tab's page HTML to a file under `~/.assist/browser/` and prints its path.
- `assist browser inspect <selector>` lists the elements matching a CSS selector, each with its size, text and the chain of elements it sits inside. `assist browser inspect --text <text>` lists the elements showing that text instead.
- `assist browser run --file <script>` shows a JavaScript file in an approval panel on the tab and, once you click **Run**, prints what it returns, or its error. [**Allow for 1 hour**](../browser-extension/#letting-agents-use-a-site) runs later scripts on that host without asking. The script is the body of an async function, so `return` the value to print. It needs Firefox 153 or later; the first time, click **Allow scripts** on the extension's options page.
- `assist browser console` prints the tab's console warnings and errors, uncaught errors and unhandled rejections, oldest first. Turn on **Record console warnings and errors** on the extension's options page first. `--all` prints every tab's, `--since <duration>` (such as `10m`) and `--grep <text>` filter them, and `--limit <n>` prints at most the newest `n`, 200 by default.
- `assist browser read` prints the tab's elements, one per line, with each one's role, name, state and a `ref_N` id the commands below act on. `--interactive` lists only links, buttons and fields. A page embedded in an iframe is listed in place once its own site is allowed; until then it is one line, and `--frame <ref>` asks to allow its site and prints only that embedded page.
- `assist browser find <query>` prints the elements whose role, name, text, placeholder or label contains `query`, with the same ids.
- `assist browser click <ref>` clicks an element.
- `assist browser type <ref> <text>` replaces a field's value with `text`; `--submit` then presses Enter.
- `assist browser navigate <url|back|forward>` loads a URL in the tab, or goes back or forward.
- `assist browser upload <file> [ref]` attaches a file of up to 20 MB to a file input, or to the page's only file input when no `ref` is given.
- `assist browser screenshot` saves the visible part of the tab as a PNG under `~/.assist/browser/` and prints its path. The first time, Firefox asks to let the extension access all websites, which it uses only for screenshots.
- `assist browser signin` fills in the tab's [sign-in form from 1Password](#signing-in-from-1password).
- `assist browser tabs` lists the tabs in the session's own window with their ids, or every tab of another browser with `--browser`. `--open <url>` opens a tab, and `--close <id>` and `--focus <id>` close or switch to one.

`click`, `type` and `navigate` print the tab's URL once the page settles. Run `read` again after the page changes, as its ids are only good for the page they came from.

`assist browser` commands go to a Firefox profile kept for agents, `assist-agent`, with sign-ins and site permissions of its own that are kept between runs. Name another profile, or the Firefox program `assist browser open` starts (under WSL, its Windows path):

```bash
assist config set browser.agentProfile <name>
assist config set browser.firefoxPath <path> --node
```

Each session works in its own window, which stays open after the session ends.

Every command that opens, reads or acts on a page needs `--doing <text>`, up to 60 characters saying what it is for, such as `--doing "Opening order 1042"`. The page shows it while the command runs.

`assist browser` commands also take:

- `--url <text>` to use the most recently used tab whose URL contains `text` instead of the tab in front.
- `--browser <id>` to send it to another connected browser, by the id or name `assist browser status` prints, instead of the agent profile.
- `--server <url>` to name the web server the extension connects to, when it isn't `http://localhost:3100`.

### Signing in from 1Password

`assist browser signin` fills the username, password and one-time code fields showing on the tab from the 1Password login saved for that site, without printing them. It prints the item it used and the fields it filled, and leaves submitting the form to you. When a site asks for them one page at a time, run it on each page.

- `--item <name-or-id>` picks the 1Password item, such as when several match the site.
- `--frame <ref>` signs in to a page embedded in the tab, such as a payment provider in a checkout.
- `--username-ref`, `--password-ref` and `--code-ref` each name the field to fill, by its id from `read`.

It needs the [1Password CLI](https://developer.1password.com/docs/cli/get-started/), signed in. To use one that isn't on your `PATH`:

```bash
assist config set browser.opPath <path> --node
```

### Keeping several logins for a site

When a site has several accounts, name each in `browser.logins` and it stays signed in separately. Give its 1Password item and say when agents should use it, in the repo's `assist.yml`:

```yaml
browser:
  logins:
    admin:
      item: Acme staging admin
      use: checking the admin pages
    customer:
      item: Acme staging customer
      use: placing orders
```

- `assist browser tabs --open <url> --login <name>` opens a page as that login.
- `assist browser logins` lists the logins, with when to use each.
- `assist browser logins remove <name>` signs a login out by deleting its cookies and site data. It stays in `browser.logins`.

## assist netcap

netcap records the `fetch` and XHR requests a browser page makes, with their responses, to a JSONL file. It pairs with its own browser extension.

- `assist netcap` starts the recorder and prints the extension's folder. Load it unpacked as above; Firefox needs version 128 or later. Browse, and matching requests are added to `~/.assist/netcap/capture.jsonl`. Press **Ctrl+C** to stop.
  - `-f <text>` records only requests whose URL contains `text`.
  - `-o <dir>` writes the file to another folder, and `-p <port>` listens on a port other than 8723.
  - Run it again after changing `-f` or `-p`, and reload the extension.
- `assist netcap extract-linkedin-posts [file]` reads the LinkedIn posts out of a capture, with each one's text, author, mentions, links and permalink, and writes them to `posts.json` beside it.
