import { beforeEach, describe, expect, it, vi } from "vitest";
import { claudeConversationReader } from "../../../shared/harnessAdapters/claudeConversationReader";
import { makeSession } from "../../../test/mothers/makeSession";
import { contextAfterReference } from "../summarise/contextAfterReference";
import { readTranscriptChunk } from "../summarise/readTranscriptChunk";
import {
	scanTranscriptForTitle,
	TITLE_SCAN_MAX_BYTES,
} from "./scanTranscriptForTitle";
import type { Session } from "./types";

vi.mock("../summarise/readTranscriptChunk", () => ({
	readTranscriptChunk: vi.fn(),
}));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const readChunk = vi.mocked(readTranscriptChunk);

const CHUNK = 256 * 1024;
const REPLY = `Saving a client record twice drops the contact email — ${"é".repeat(120)}`;

const line = (record: unknown): string => `${JSON.stringify(record)}\n`;
const user = (content: string) =>
	line({ type: "user", message: { role: "user", content } });
const assistant = (text: string) =>
	line({
		type: "assistant",
		message: { role: "assistant", content: [{ type: "text", text }] },
	});
const startup = (bytes: number) =>
	line({ type: "api-request-blob", blob: "x".repeat(bytes) });
const PROMPT = user("https://github.com/staff0rd/sandbox/issues/8");

let file = Buffer.alloc(0);
const write = (...lines: string[]) => {
	file = Buffer.from(lines.join(""));
};
const append = (text: string | Buffer) => {
	file = Buffer.concat([file, Buffer.from(text)]);
};
const scan = (session: Session, path = "/s.jsonl") =>
	scanTranscriptForTitle(
		session,
		claudeConversationReader,
		path,
		contextAfterReference,
	);
const offsets = () => readChunk.mock.calls.map(([, offset]) => offset);

describe("scanTranscriptForTitle", () => {
	let session: Session;

	beforeEach(() => {
		vi.clearAllMocks();
		readChunk.mockImplementation((_path, offset, maxBytes) =>
			file.subarray(offset, offset + maxBytes),
		);
		session = makeSession();
	});

	it("finds a reply behind more than 400 KB of startup records", () => {
		write(PROMPT, ...Array.from({ length: 9 }, () => startup(50_000)));
		expect(file.length).toBeGreaterThan(400 * 1024);
		append(assistant(REPLY));

		expect(scan(session)).toBe(REPLY);
	});

	it("reads a record split inside a multi-byte character by a chunk boundary", () => {
		const reply = assistant(REPLY);
		const splitAt = Buffer.from(reply).indexOf("é") + 1;
		const overhead = Buffer.byteLength(PROMPT + startup(0));
		write(PROMPT, startup(CHUNK - overhead - splitAt), reply);
		expect(file[CHUNK]).toBe(Buffer.from("é")[1]);

		expect(scan(session)).toBe(REPLY);
	});

	it("stops reading once it has enough context", () => {
		write(PROMPT, assistant(REPLY), startup(CHUNK * 4));

		expect(scan(session)).toBe(REPLY);
		expect(offsets()).toEqual([0]);
	});

	it("resumes after the startup records it already scanned", () => {
		write(PROMPT, startup(CHUNK * 2));
		const scanned = file.length;
		expect(scan(session)).toBeUndefined();

		readChunk.mockClear();
		append(assistant(REPLY));

		expect(scan(session)).toBe(REPLY);
		expect(offsets()).toEqual([scanned]);
	});

	it("adds up context that arrives over several scans", () => {
		write(PROMPT, assistant("first ".repeat(12).trim()));
		expect(scan(session)).toBeUndefined();

		append(assistant("second ".repeat(10).trim()));

		expect(scan(session)).toBe(
			`${"first ".repeat(12).trim()}\n${"second ".repeat(10).trim()}`,
		);
	});

	it("retries a record that was only partly written", () => {
		const reply = Buffer.from(assistant(REPLY));
		write(PROMPT);
		append(reply.subarray(0, 100));
		expect(scan(session)).toBeUndefined();

		append(reply.subarray(100));

		expect(scan(session)).toBe(REPLY);
	});

	it("gives up at the upper bound and reads nothing on later changes", () => {
		write(PROMPT, startup(TITLE_SCAN_MAX_BYTES), assistant(REPLY));

		expect(scan(session)).toBeUndefined();
		const read = readChunk.mock.calls.reduce((sum, [, , max]) => sum + max, 0);
		expect(read).toBe(TITLE_SCAN_MAX_BYTES);

		readChunk.mockClear();
		expect(scan(session)).toBeUndefined();
		expect(readChunk).not.toHaveBeenCalled();
	});

	it("starts over when the session moves to another transcript", () => {
		write(PROMPT, startup(1000));
		expect(scan(session)).toBeUndefined();

		write(PROMPT, assistant(REPLY));

		expect(scan(session, "/other.jsonl")).toBe(REPLY);
	});
});
