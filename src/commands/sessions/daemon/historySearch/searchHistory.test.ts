import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { discoverHistoryEntries } from "../../shared/discoverHistoryEntries";
import type { HistoryEntry } from "../../shared/HistoryEntry";
import { appendTranscriptEcho } from "../appendTranscriptEcho";
import { daemonPaths } from "../daemonPaths";
import { searchHistory } from "./searchHistory";

vi.mock("../daemonPaths", () => ({ daemonPaths: { transcriptEchoes: "" } }));
vi.mock("../repoGroupForCwd", () => ({ repoGroupForCwd: () => undefined }));
vi.mock("../../shared/discoverHistoryEntries", () => ({
	discoverHistoryEntries: vi.fn(),
}));

const paths = daemonPaths as { transcriptEchoes: string };

describe("searchHistory", () => {
	let dir: string;

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "search-history-"));
		paths.transcriptEchoes = dir;
		const filePath = join(dir, "conv-1.transcript.jsonl");
		writeFileSync(
			filePath,
			JSON.stringify({
				type: "user",
				message: {
					role: "user",
					content: "The user declined to answer the questions.",
				},
			}),
		);
		vi.mocked(discoverHistoryEntries).mockResolvedValue([
			{ session: { sessionId: "conv-1", cwd: dir }, filePath } as HistoryEntry,
		]);
		appendTranscriptEcho("conv-1", {
			at: "2026-11-16T10:00:00.000Z",
			command: "ask-question",
			text: "Declined to answer",
			replies: [{ questions: ["Which colour?"], answer: "Declined to answer" }],
		});
	});
	afterEach(() => rmSync(dir, { recursive: true }));

	it("finds a session by the question of a form it declined", async () => {
		const hits = await searchHistory(dir, "colour");
		expect(hits).toMatchObject([
			{ sessionId: "conv-1", snippet: { match: "colour" } },
		]);
	});

	it("leaves out a session whose questions don't match", async () => {
		expect(await searchHistory(dir, "flavour")).toEqual([]);
	});
});
