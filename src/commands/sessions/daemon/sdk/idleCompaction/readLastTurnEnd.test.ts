import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readLastTurnEnd } from "./readLastTurnEnd";

function transcript(lines: unknown[]): string {
	const path = join(mkdtempSync(join(tmpdir(), "last-turn-")), "t.jsonl");
	writeFileSync(path, `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
	return path;
}

describe("readLastTurnEnd", () => {
	it("returns the last main-chain assistant message's timestamp", async () => {
		const path = transcript([
			{ type: "assistant", timestamp: "2026-12-04T10:00:00.000Z" },
			{
				type: "assistant",
				isSidechain: true,
				timestamp: "2026-12-04T10:05:00.000Z",
			},
			{ type: "user", timestamp: "2026-12-04T10:06:00.000Z" },
		]);
		expect(await readLastTurnEnd(path)).toBe(
			Date.parse("2026-12-04T10:00:00.000Z"),
		);
	});

	it("returns undefined when the transcript has no assistant message", async () => {
		expect(
			await readLastTurnEnd(transcript([{ type: "user" }])),
		).toBeUndefined();
	});
});
