import { describe, expect, it } from "vitest";
import { claudeConversationReader } from "../../../shared/harnessAdapters/claudeConversationReader";
import { browserReplyText } from "../daemon/paneEcho/browserReplyText";
import { transcriptMessages } from "./transcriptMessages";
import { unseenPendingTexts } from "./unseenPendingTexts";

const delivered =
	'`assist ask-question` finished with exit code 0:\n\nUser has answered your questions: "Which?"="Red, darker". You can now continue.';

function userLine(content: string, timestamp: string): string {
	return JSON.stringify({
		type: "user",
		timestamp,
		message: { role: "user", content },
	});
}

const reply = {
	at: "2026-11-16T10:00:00.000Z",
	command: "ask-question",
	text: "Red, darker",
};

describe("transcriptMessages with pane replies", () => {
	it("shows the reply in place of the delivered deferred result", () => {
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(delivered, "2026-11-16T10:00:01.000Z")],
				[reply],
			),
		).toEqual([{ role: "user", text: "Red, darker", sent: delivered }]);
	});

	it("shows only the reply for a result that names its preview", () => {
		const sent = delivered.replace(
			"code 0:",
			'code 0 for the preview "Claude is asking a question" (ref p1a2b):',
		);
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(sent, "2026-11-16T10:00:01.000Z")],
				[reply],
			),
		).toEqual([{ role: "user", text: "Red, darker", sent }]);
	});

	describe("when two results of one command were decided in a turn", () => {
		const result = (ref: string) =>
			`\`assist ask\` finished with exit code 0 for the preview "Plan (ref pffff)" (ref ${ref}):\n\nDone`;
		const decided = (at: string, ref: string, text: string) => ({
			at,
			command: "ask",
			ref,
			text,
		});
		const replies = [
			decided("2026-11-16T10:00:01.000Z", "p0001", "Approved"),
			decided("2026-11-16T10:00:02.000Z", "p0002", "Rejected"),
		];

		it("shows each result its own reply", () => {
			const first = result("p0001");
			const second = result("p0002");
			expect(
				transcriptMessages(
					claudeConversationReader,
					[
						userLine(first, "2026-11-16T10:00:03.000Z"),
						userLine(second, "2026-11-16T10:00:04.000Z"),
					],
					replies,
				),
			).toEqual([
				{ role: "user", text: "Approved", sent: first },
				{ role: "user", text: "Rejected", sent: second },
			]);
		});

		it("shows every reply when the results were delivered as one message", () => {
			const sent = `${result("p0002")}\n\n${result("p0001")}`;
			expect(
				transcriptMessages(
					claudeConversationReader,
					[userLine(sent, "2026-11-16T10:00:03.000Z")],
					replies,
				),
			).toEqual([{ role: "user", text: "Rejected\n\nApproved", sent }]);
		});
	});

	it("carries the answered questions and still drops the pending copy", () => {
		const replies = [{ questions: ["Which?"], answer: "Red, darker" }];
		const rows = transcriptMessages(
			claudeConversationReader,
			[userLine(delivered, "2026-11-16T10:00:01.000Z")],
			[{ ...reply, replies }],
		);
		expect(rows).toEqual([
			{ role: "user", text: "Red, darker", replies, sent: delivered },
		]);
		expect(unseenPendingTexts([delivered], rows)).toEqual([]);
	});

	it.each([
		[
			"answered in the pane",
			[
				{
					...reply,
					command: "browser",
					text: "Allowed assist to act on x.com",
				},
			],
			"Allowed assist to act on x.com",
		],
		["answered in Firefox", [], ""],
	])("carries a browser command's result when %s", (_where, replies, text) => {
		const sent =
			"`assist browser read` finished with exit code 0:\n\ntab: https://x.com/\nbanner [ref_1]";
		const rows = transcriptMessages(
			claudeConversationReader,
			[userLine(sent, "2026-11-16T10:00:01.000Z")],
			replies,
		);
		const result = {
			command: "assist browser read",
			exitCode: 0,
			output: "tab: https://x.com/\nbanner [ref_1]",
		};
		expect(rows).toEqual([{ role: "user", text, result, sent }]);
		expect(unseenPendingTexts([sent], rows)).toEqual([]);
	});

	it("carries no result when the user denied the browser request", () => {
		const sent =
			"`assist browser read` finished with exit code 1:\n\nassist was not allowed to act on x.com";
		const text = browserReplyText(
			JSON.stringify({
				prompt: "p1",
				wants: "act on x.com",
				browser: "agent",
				allowIn: "pane",
			}),
			{ answers: { browserAnswer: "deny" } },
		);
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(sent, "2026-11-16T10:00:01.000Z")],
				[{ ...reply, command: "browser", text }],
			),
		).toEqual([
			{ role: "user", text: "Did not allow assist to act on x.com", sent },
		]);
	});

	it("carries every question of a declined form", () => {
		const sent =
			"`assist ask-question` finished with exit code 1:\n\nThe user declined to answer the questions.";
		const text = "Declined to answer";
		const replies = [{ questions: ["Which?", "How many?"], answer: text }];
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(sent, "2026-11-16T10:00:01.000Z")],
				[{ ...reply, text, replies }],
			),
		).toEqual([{ role: "user", text, replies, sent }]);
	});

	it("never inserts a reply as its own row", () => {
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine("hello", "2026-11-16T10:00:01.000Z")],
				[reply],
			),
		).toEqual([{ role: "user", text: "hello" }]);
	});

	it("leaves a result delivered before the reply as sent", () => {
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(delivered, "2026-11-16T09:59:59.000Z")],
				[reply],
			),
		).toEqual([{ role: "user", text: delivered }]);
	});

	it("leaves a deferred result without a pane decision as sent", () => {
		const other = "`assist ask-question` finished with exit code 1:\n\nboom";
		expect(
			transcriptMessages(
				claudeConversationReader,
				[
					userLine(delivered, "2026-11-16T10:00:01.000Z"),
					userLine(other, "2026-11-16T10:05:00.000Z"),
				],
				[reply],
			),
		).toEqual([
			{ role: "user", text: "Red, darker", sent: delivered },
			{ role: "user", text: other },
		]);
	});

	it("uses the latest reply when an earlier one was never delivered", () => {
		const stale = { ...reply, at: "2026-11-16T09:00:00.000Z", text: "old" };
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(delivered, "2026-11-16T10:00:01.000Z")],
				[reply, stale],
			),
		).toEqual([{ role: "user", text: "Red, darker", sent: delivered }]);
	});

	it("matches a reply command to the leading words of the delivered label", () => {
		const sent =
			"`assist backlog add-phase a1` finished with exit code 1:\n\nRejected: no";
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(sent, "2026-11-16T10:00:01.000Z")],
				[{ at: reply.at, command: "backlog", text: "Rejected\n\nno" }],
			),
		).toEqual([{ role: "user", text: "Rejected\n\nno", sent }]);
	});

	it("does not match a command that only shares a prefix", () => {
		expect(
			transcriptMessages(
				claudeConversationReader,
				[userLine(delivered, "2026-11-16T10:00:01.000Z")],
				[{ at: reply.at, command: "ask", text: "Approved" }],
			),
		).toEqual([{ role: "user", text: delivered }]);
	});

	it("shows closed previews as their own rows where they were closed", () => {
		const close = (at: string, title: string) => ({
			at,
			command: "ask-question",
			text: "Closed without a decision",
			closed: { title, kind: "question" as const, prNumber: null },
		});
		expect(
			transcriptMessages(
				claudeConversationReader,
				[
					userLine("before", "2026-11-16T09:00:00.000Z"),
					userLine(delivered, "2026-11-16T10:00:01.000Z"),
				],
				[
					close("2026-11-16T11:00:00.000Z", "Late"),
					close("2026-11-16T09:30:00.000Z", "Early"),
				],
			),
		).toEqual([
			{ role: "user", text: "before" },
			{ role: "closed", title: "Early", kind: "question", prNumber: null },
			{ role: "user", text: delivered },
			{ role: "closed", title: "Late", kind: "question", prNumber: null },
		]);
	});
});
