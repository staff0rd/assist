import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appendTranscriptEcho } from "../appendTranscriptEcho";
import { daemonPaths } from "../daemonPaths";
import { findQuestionMatch } from "./findQuestionMatch";

vi.mock("../daemonPaths", () => ({ daemonPaths: { transcriptEchoes: "" } }));

const paths = daemonPaths as { transcriptEchoes: string };

describe("findQuestionMatch", () => {
	beforeEach(() => {
		paths.transcriptEchoes = mkdtempSync(join(tmpdir(), "echoes-"));
	});
	afterEach(() => rmSync(paths.transcriptEchoes, { recursive: true }));

	it("finds the question of a declined form read back from disk", async () => {
		appendTranscriptEcho("conv-1", {
			at: "2026-11-16T10:00:00.000Z",
			command: "ask-question",
			text: "Declined to answer",
			replies: [{ questions: ["Which colour?"], answer: "Declined to answer" }],
		});
		expect(await findQuestionMatch("conv-1", "COLOUR")).toEqual({
			before: "Which ",
			match: "colour",
			after: "?",
		});
	});

	it("finds nothing in replies with no recorded question", async () => {
		appendTranscriptEcho("conv-1", {
			at: "2026-11-16T10:00:00.000Z",
			command: "ask-question",
			text: "Red",
		});
		expect(await findQuestionMatch("conv-1", "Red")).toBeNull();
	});
});
