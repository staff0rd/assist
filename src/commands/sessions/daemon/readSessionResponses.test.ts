import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const daemonLog = vi.fn();
vi.mock("./daemonLog", () => ({
	daemonLog: (message: string) => daemonLog(message),
}));

import { writeSessionTranscripts } from "../../../test/writeSessionTranscripts";
import { readSessionResponses } from "./readSessionResponses";

const main = [{ id: "m1", input: 10, output: 1 }];
const first = [{ id: "a1", input: 20, output: 2 }];
const second = [{ id: "b1", input: 30, output: 3 }];

describe("readSessionResponses", () => {
	let dir: string;

	beforeEach(() => {
		vi.clearAllMocks();
		dir = fs.mkdtempSync(path.join(os.tmpdir(), "session-responses-"));
	});

	afterEach(() => {
		fs.rmSync(dir, { recursive: true, force: true });
	});

	const readIds = async (transcriptPath: string) =>
		(await readSessionResponses(transcriptPath)).map((r) => r.messageId);

	it("returns only the main responses when there are no sub-agents", async () => {
		const transcript = writeSessionTranscripts(dir, main);

		expect(await readIds(transcript)).toEqual(["m1"]);
		expect(daemonLog).not.toHaveBeenCalled();
	});

	it("adds the responses of every sub-agent transcript and ignores other files", async () => {
		const transcript = writeSessionTranscripts(dir, main, {
			"agent-a.jsonl": first,
			"agent-b.jsonl": second,
			"agent-a.meta.json": [{ id: "meta", input: 1, output: 1 }],
		});

		expect(await readIds(transcript)).toEqual(["m1", "a1", "b1"]);
	});

	it("logs and skips a sub-agent transcript that cannot be read", async () => {
		const transcript = writeSessionTranscripts(dir, main, {
			"agent-a.jsonl": "unreadable",
			"agent-b.jsonl": second,
		});

		expect(await readIds(transcript)).toEqual(["m1", "b1"]);
		expect(daemonLog).toHaveBeenCalledTimes(1);
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining("agent-a.jsonl"),
		);
	});

	it("logs a sub-agent folder that cannot be listed and keeps the main responses", async () => {
		const transcript = writeSessionTranscripts(dir, main);
		fs.mkdirSync(path.join(dir, "c1"));
		fs.writeFileSync(path.join(dir, "c1", "subagents"), "");

		expect(await readIds(transcript)).toEqual(["m1"]);
		expect(daemonLog).toHaveBeenCalledTimes(1);
	});

	it("rejects when the main transcript cannot be read", async () => {
		await expect(
			readSessionResponses(path.join(dir, "missing.jsonl")),
		).rejects.toThrow("ENOENT");
	});
});
