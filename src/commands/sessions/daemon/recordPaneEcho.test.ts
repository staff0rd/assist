import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { PrPreview } from "../shared/SessionInfoBase";
import { appendTranscriptEcho } from "./appendTranscriptEcho";
import type { Session } from "./createSession";
import { recordPaneEcho } from "./recordPaneEcho";
import type { OpenPreview } from "./types";

vi.mock("./appendTranscriptEcho", () => ({ appendTranscriptEcho: vi.fn() }));
vi.mock("../shared/conversationOf", () => ({
	conversationOf: () => ({ id: "conv-1" }),
}));

const questionBody = JSON.stringify({
	questions: [
		{
			question: "Which colour?",
			header: "Colour",
			multiSelect: false,
			options: [
				{ label: "Red", description: "" },
				{ label: "Blue", description: "" },
			],
		},
	],
});

function paneSession(
	kind: PrPreview["kind"],
	sdk = true,
	body = questionBody,
): Session {
	return makeSession({
		id: "1",
		pty: (sdk ? { sdk: {} } : {}) as Session["pty"],
		openPreviewEntries: [
			{
				preview: {
					requestId: "r1",
					title: "T",
					body,
					prNumber: null,
					kind,
				},
			},
		],
	});
}

function echo(session: Session, d: Record<string, unknown>) {
	recordPaneEcho(session, session.openPreviewEntries?.[0] as OpenPreview, d);
}

describe("recordPaneEcho", () => {
	beforeEach(() => vi.mocked(appendTranscriptEcho).mockClear());

	it("records a question's full answer tied to ask-question", () => {
		const session = paneSession("question");
		echo(session, {
			answers: { "Which colour?": "Red, but darker" },
		});
		expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
			at: expect.any(String),
			command: "ask-question",
			text: "Red, but darker",
			replies: [{ questions: ["Which colour?"], answer: "Red, but darker" }],
		});
		expect(session.lastEchoAt).toBeDefined();
	});

	it("records a declined form with its questions", () => {
		echo(paneSession("question"), { decision: "reject" });
		expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
			at: expect.any(String),
			command: "ask-question",
			text: "Declined to answer",
			replies: [{ questions: ["Which colour?"], answer: "Declined to answer" }],
		});
	});

	it.each([
		["question", "ask-question"],
		["pr", ""],
	] as const)("records a closed %s preview as closed", (kind, command) => {
		const session = paneSession(kind);
		echo(session, { decision: "reject", dismissed: true });
		expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
			at: expect.any(String),
			command,
			text: "Closed without a decision",
			closed: expect.objectContaining({ title: "T", kind, prNumber: null }),
		});
		expect(session.lastEchoAt).toBeDefined();
	});

	it("ties a new session reply to the command that raised it", () => {
		const session = paneSession("new-session", true, "");
		const preview = session.openPreviewEntries?.[0]?.preview as PrPreview;
		preview.newSession = { type: "draft", repo: "target" };
		echo(session, { decision: "approve" });
		expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
			at: expect.any(String),
			command: "draft",
			text: "Approved",
		});
	});

	it("records nothing when a high-level review starts fresh", () => {
		echo(paneSession("high-level-review"), {
			decision: "reject",
			dismissed: true,
			restart: true,
		});
		expect(appendTranscriptEcho).not.toHaveBeenCalled();
	});

	it("records the reference of the decided preview", () => {
		const session = paneSession("ask", true, "");
		const entry = session.openPreviewEntries?.[0] as OpenPreview;
		entry.ref = "p1a2b";
		echo(session, { decision: "approve" });
		expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
			at: expect.any(String),
			command: "ask",
			text: "Approved",
			ref: "p1a2b",
		});
	});

	it("records nothing for a non-SDK session", () => {
		echo(paneSession("question", false), {
			answers: { "Which colour?": "Red" },
		});
		expect(appendTranscriptEcho).not.toHaveBeenCalled();
	});

	it.each([
		[
			"check",
			{ answers: { result: "works", note: "ok" } },
			"ask-check",
			"Works\n\nok",
		],
		["ask", { decision: "approve" }, "ask", "Approved"],
		[
			"backlog-item",
			{ decision: "reject", reason: "No" },
			"backlog",
			"Rejected\n\nNo",
		],
		["rule", { decision: "approve" }, "rules", "Approved"],
		["design", { decision: "approve" }, "ask-design", "Approved"],
	] as const)(
		"records a %s reply tied to its command",
		(kind, d, command, text) => {
			echo(paneSession(kind, true, ""), d);
			expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
				at: expect.any(String),
				command,
				text,
			});
		},
	);

	it.each([
		["allow", "act on x.com", "Allowed assist to act on x.com"],
		["run", "run a script on x.com", "Allowed assist to run a script on x.com"],
		[
			"allow-hour",
			"run a script on x.com",
			"Allowed assist to run a script on x.com, and later scripts there for 1 hour",
		],
		["deny", "act on x.com", "Did not allow assist to act on x.com"],
	])(
		"records %s for a browser request in words",
		(browserAnswer, wants, text) => {
			const body = JSON.stringify({
				prompt: "p1",
				wants,
				browser: "agent",
				allowIn: "pane",
			});
			echo(paneSession("browser-request", true, body), {
				answers: { browserAnswer },
			});
			expect(appendTranscriptEcho).toHaveBeenCalledWith("conv-1", {
				at: expect.any(String),
				command: "browser",
				text,
			});
		},
	);

	it("records nothing for a preview kind with no reply", () => {
		echo(paneSession("pr", true, ""), { decision: "approve" });
		expect(appendTranscriptEcho).not.toHaveBeenCalled();
	});
});
