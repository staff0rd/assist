import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { claudeConversationReader as reader } from "./claudeConversationReader";

const fixture = (name: string): Record<string, unknown>[] =>
	readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8")
		.split("\n")
		.filter(Boolean)
		.map((line) => JSON.parse(line));

const transcript = fixture("claudeTranscript.jsonl");
const excluded = fixture("claudeExcluded.jsonl");
const queued = fixture("claudeQueuedCommand.jsonl");
const askedAt = transcript.findIndex(
	(entry) =>
		JSON.stringify(entry).includes('"name":"AskUserQuestion"') &&
		entry.type === "assistant",
);
const answeredTurn = transcript.findIndex(
	(entry) =>
		entry.type === "assistant" &&
		(entry.message as { content: { type: string }[] }).content[0].type ===
			"text",
);

describe("claudeConversationReader", () => {
	it("normalizes a captured session's prompts, replies, tool calls and results", () => {
		const events = reader.events(transcript);
		expect(events.map(({ kind }) => kind)).toEqual([
			"message",
			"tool",
			"toolResult",
			"message",
			"tool",
			"toolResult",
			"tool",
			"toolResult",
		]);
		expect(events[0]).toEqual({
			kind: "message",
			role: "user",
			text: "/refine a1339",
			at: "2026-10-30T11:32:31.287Z",
			uuid: "a19bb8ad-f87d-4b74-bfe7-ec861368d48e",
		});
		expect(events[1]).toMatchObject({
			kind: "tool",
			tool: "Bash",
			operations: [{ kind: "command", tool: "Bash" }],
		});
		expect(events[3]).toMatchObject({ kind: "message", role: "assistant" });
		expect(events[4]).toMatchObject({
			tool: "AskUserQuestion",
			operations: [{ kind: "question" }],
		});
		expect(events[6]).toMatchObject({
			tool: "Edit",
			target: expect.stringMatching(/assist-phone\.html$/),
			operations: [
				{
					kind: "fileWrite",
					path: expect.stringMatching(/assist-phone\.html$/),
				},
			],
		});
	});

	it("excludes captured replayed system content, meta, sidechain, task notifications and failed results", () => {
		expect(excluded.length).toBeGreaterThan(0);
		expect(
			reader.events(excluded).filter(({ kind }) => kind !== "interrupt"),
		).toEqual([]);
	});

	it("reads a prompt absorbed mid-turn as a user message in transcript order", () => {
		const users = reader
			.events(queued)
			.filter((event) => event.kind === "message" && event.role === "user");
		expect(users).toEqual([
			{
				kind: "message",
				role: "user",
				text: "gimme url\n\nalso /draft a market explorer so i can check buy/sell prices myslf",
				at: "2026-11-18T11:29:57.434Z",
				uuid: "d371b4da-3329-42a4-8dc0-b8ce678c8731",
				rewindTo: "459ed822-336c-41c7-be10-1ffd88725844",
			},
			expect.objectContaining({
				text: expect.stringMatching(/^is this separate to a1794/),
			}),
		]);
	});

	it("reads a flagged compaction summary as its own event, minus the injected reminder", () => {
		const summary = {
			type: "user",
			uuid: "c1",
			timestamp: "2026-12-23T00:00:00.000Z",
			isCompactSummary: true,
			message: {
				role: "user",
				content:
					"This session is being continued.\n\n<system-reminder>\ntools\n</system-reminder>\nThe user ran <command-name>/draft</command-name>.",
			},
		};
		expect(reader.events([summary])).toEqual([
			{
				kind: "compaction",
				text: "This session is being continued.\n\nThe user ran <command-name>/draft</command-name>.",
				at: "2026-12-23T00:00:00.000Z",
			},
		]);
	});

	it("keeps a prompt that quotes a summary's opening words as a user message", () => {
		const text = "This session is being continued from a previous conversation";
		expect(
			reader.events([
				{ type: "user", message: { role: "user", content: text } },
			]),
		).toEqual([{ kind: "message", role: "user", text }]);
	});

	it("ignores hook and task-notification attachments", () => {
		const others = queued.filter(
			(entry) =>
				entry.type === "attachment" &&
				(entry.attachment as { commandMode?: string }).commandMode !== "prompt",
		);
		expect(others).toHaveLength(2);
		expect(reader.events(others)).toEqual([]);
	});

	it("marks interrupts without turning them into prompts", () => {
		expect(
			reader.events(excluded).filter(({ kind }) => kind === "interrupt"),
		).not.toEqual([]);
	});

	it("reports a pending question as asking and a finished turn as waiting", () => {
		expect(reader.lifecycle(transcript.slice(0, askedAt + 1))).toEqual({
			status: "waiting",
			asking: true,
		});
		expect(reader.lifecycle(transcript.slice(0, answeredTurn + 1))).toEqual({
			status: "waiting",
			asking: false,
		});
		expect(reader.lifecycle(transcript.slice(0, 9)).status).toBe("running");
	});

	it("changes its fingerprint as the transcript grows", () => {
		const first = reader.fingerprint(transcript.slice(0, answeredTurn));
		expect(reader.fingerprint(transcript.slice(0, answeredTurn + 1))).not.toBe(
			first,
		);
	});

	it("recognises every entry shape in captured sessions", () => {
		expect(
			reader.unrecognised?.([...transcript, ...excluded, ...queued]),
		).toEqual([]);
	});

	it("reports unknown entry types and content blocks once each", () => {
		const [prompt] = transcript.filter((entry) => entry.type === "user");
		expect(
			reader.unrecognised?.([
				...transcript,
				{ type: "hologram", timestamp: "2026-11-10T00:00:00.000Z" },
				{ type: "hologram" },
				{
					...prompt,
					message: { role: "user", content: [{ type: "video" }] },
				},
				{ type: "assistant", message: { content: { type: "text" } } },
			]),
		).toEqual(["hologram", "user/video", "assistant/content"]);
	});

	it("binds to the claude session id under the cwd's project dir", () => {
		expect(
			reader.watchTarget({ cwd: "/repo", claudeSessionId: "abc" })?.file,
		).toBe("abc.jsonl");
		expect(
			reader.watchTarget({ cwd: "/repo", harnessSessionId: "x" }),
		).toBeNull();
	});
});
