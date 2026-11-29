---
id: transcripts
title: Meeting transcripts
group: Integrations
order: 6
covers: []
---

assist cleans up and merges the `.vtt` transcripts your meeting tool exports. Where they come from and where the results go is up to you.

## Collapsing several conversations into one

1. Read each source with `assist transcript clean <file> --timestamps`, which starts each speaker turn with its time so the passages worth keeping can be cited as ranges.
2. Write the ranges to keep to a JSON file, with a reason for each passage dropped: `{ "keep": [{ "file": "a.vtt", "from": "00:14:22", "to": "00:19:40" }], "removed": ["private", "off-topic"] }`.
3. Run `assist transcript merge a.vtt b.vtt --select selection.json --out merged.vtt`. The passages land on one continuous timeline, with notes naming the sources, how many passages were removed and where each one started.

See [`assist transcript`](../cli-transcript/) for every option.
