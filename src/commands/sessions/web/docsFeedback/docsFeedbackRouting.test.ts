import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Readable } from "node:stream";
import type { IPty } from "node-pty";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../test/mothers/makeSession";
import { findDocsSession } from "../../daemon/findDocsSession";
import type { WriteTarget } from "../../daemon/lastWriteTimes";
import { requestDaemonReply } from "../../daemon/requestDaemonReply";
import type { Session } from "../../daemon/types";
import { docsFeedback } from "./docsFeedback";

vi.mock("../../daemon/requestDaemonReply", () => ({
	requestDaemonReply: vi.fn(),
}));
vi.mock("../../daemon/recordPromptJournal", () => ({
	recordPromptJournal: vi.fn(),
}));
vi.mock("../../daemon/daemonLog", () => ({ daemonLog: vi.fn() }));

const source = "docs/guide/ships/mining.md";
let temp: string;

function checkout(name: string): string {
	const cwd = join(temp, name);
	mkdirSync(dirname(join(cwd, source)), { recursive: true });
	writeFileSync(join(cwd, source), "Mining.\n");
	return cwd;
}

function claudeWrite(hour: number, file: string): string {
	return JSON.stringify({
		type: "assistant",
		timestamp: `2026-10-25T0${hour}:00:00Z`,
		message: {
			content: [{ type: "tool_use", name: "Edit", input: { file_path: file } }],
		},
	});
}

function agent(
	id: string,
	cwd: string,
	writes: { hour: number; file: string }[] = [],
): Session {
	const transcriptPath = join(temp, `${id}.jsonl`);
	writeFileSync(
		transcriptPath,
		writes
			.map(({ hour, file }) => claudeWrite(hour, join(cwd, file)))
			.join("\n"),
	);
	return makeSession({
		id,
		cwd,
		pty: {} as IPty,
		claudeSessionId: id,
		transcriptPath,
		transcriptPathKey: `claude:${id}`,
	});
}

function preview(id: string, cwd: string): Session {
	return makeSession({
		id,
		cwd,
		pty: {} as IPty,
		commandType: "run",
		server: true,
	});
}

async function comment(...sessions: Session[]): Promise<string | undefined> {
	let routed: string | undefined;
	vi.mocked(requestDaemonReply).mockImplementation(async (message) => {
		routed = await findDocsSession(
			new Map(sessions.map((session) => [session.id, session])),
			message as unknown as WriteTarget,
		);
		return { ok: routed !== undefined, message: "" };
	});
	const body = {
		pageId: "ships/mining",
		heading: "Mining",
		source,
		selection: "ore",
		prompt: "Name the ore",
	};
	const req = Object.assign(
		Readable.from([Buffer.from(JSON.stringify(body))]),
		{
			headers: {},
		},
	) as unknown as IncomingMessage;
	const res = { setHeader: vi.fn(), writeHead: vi.fn(), end: vi.fn() };
	await docsFeedback(req, res as unknown as ServerResponse);
	expect(requestDaemonReply).toHaveBeenCalled();
	return routed;
}

describe("a comment on a page in another repo's docs/guide", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		temp = mkdtempSync(join(tmpdir(), "docs-routing-"));
	});
	afterEach(() => rmSync(temp, { recursive: true, force: true }));

	it("goes to the session sharing the preview's directory", async () => {
		const cwd = checkout("a");
		expect(
			await comment(
				agent("shares", cwd),
				agent("writer", checkout("b"), [{ hour: 5, file: source }]),
				preview("server", cwd),
			),
		).toBe("shares");
	});

	it("goes to the last writer of the page when there is no preview", async () => {
		const cwd = checkout("a");
		expect(
			await comment(
				agent("older", cwd, [{ hour: 1, file: source }]),
				agent("page", cwd, [{ hour: 2, file: source }]),
				agent("folder", cwd, [{ hour: 3, file: "docs/guide/index.md" }]),
			),
		).toBe("page");
	});

	it("goes to the last writer in the pages folder when none wrote the page", async () => {
		const cwd = checkout("a");
		expect(
			await comment(
				agent("older", cwd, [{ hour: 1, file: "docs/guide/index.md" }]),
				agent("folder", cwd, [{ hour: 2, file: "docs/guide/index.md" }]),
				agent("outside", cwd, [{ hour: 3, file: "docs/src/notes.md" }]),
			),
		).toBe("folder");
	});

	it("goes to no session when none wrote in the pages folder", async () => {
		const cwd = checkout("a");
		expect(
			await comment(
				agent("idle", cwd),
				agent("outside", cwd, [
					{ hour: 1, file: "docs/src/notes.md" },
					{ hour: 2, file: "docs/guidebook/index.md" },
				]),
			),
		).toBeUndefined();
	});
});
