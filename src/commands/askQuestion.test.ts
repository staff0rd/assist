import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockRequestPreviewDecision = vi.fn();
const mockReadStdin = vi.fn();
const mockLoadConfig = vi.fn();
const mockIsLive = vi.fn();
const mockActiveHarness = vi.fn();

vi.mock("../lib/activeHarness", () => ({
	activeHarness: () => mockActiveHarness(),
}));

vi.mock("./sessions/shared/daemonSessionLiveness", () => ({
	daemonSessionLiveness: (id: string) => mockIsLive(id),
}));

vi.mock("./sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: (request: unknown) =>
		mockRequestPreviewDecision(request),
}));

vi.mock("./backlog/import/readStdinBuffer", () => ({
	readStdinBuffer: () => mockReadStdin(),
}));

vi.mock("../shared/loadConfig", () => ({
	loadConfig: () => mockLoadConfig(),
}));

import { askQuestion } from "./askQuestion";

const questions = [
	{
		question: "Which layout?",
		header: "Layout",
		multiSelect: false,
		options: [
			{ label: "Compact", description: "One line each", preview: "● a" },
			{ label: "Grouped", description: "By repo" },
		],
	},
	{
		question: "Which events notify?",
		header: "Notify",
		multiSelect: true,
		options: [
			{ label: "Waiting", description: "Session waiting" },
			{ label: "Merged", description: "PR merged" },
		],
	},
];

function stdin(value: unknown) {
	mockReadStdin.mockResolvedValue(Buffer.from(JSON.stringify(value)));
}

describe("askQuestion", () => {
	let logged: string[];
	let errored: string[];

	beforeEach(() => {
		vi.clearAllMocks();
		logged = [];
		errored = [];
		vi.spyOn(console, "log").mockImplementation((message: string) => {
			logged.push(message);
		});
		vi.spyOn(console, "error").mockImplementation((message: string) => {
			errored.push(message);
		});
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			throw new Error(`process.exit(${code})`);
		}) as never);
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "s1");
		mockLoadConfig.mockReturnValue({ sessions: { askQuestion: true } });
		mockIsLive.mockResolvedValue("live");
		mockActiveHarness.mockReturnValue("claude");
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("opens the preview on Codex and returns its answer without exit notifications", async () => {
		mockActiveHarness.mockReturnValue("codex");
		stdin({ questions: [questions[0]] });
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: { "Which layout?": "Compact" },
		});
		await askQuestion({ json: "-" });
		expect(mockRequestPreviewDecision).toHaveBeenCalled();
		expect(logged.join("\n")).toContain("Compact");
	});

	it.each([
		["no questions", { questions: [] }, "at least 1 question"],
		[
			"one option",
			{ questions: [{ ...questions[0], options: [questions[0].options[0]] }] },
			"at least 2 options",
		],
		[
			"missing multiSelect",
			{ questions: [{ ...questions[0], multiSelect: undefined }] },
			"questions.0.multiSelect",
		],
	])("rejects %s before opening the pane", async (_, input, message) => {
		stdin(input);

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain(message);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	const HEADING =
		"Error: each question must be 30 words or fewer and its context 40 words or fewer:";
	const FOOTER = "Shorten these and re-run assist ask-question.";
	const words = (count: number) =>
		Array.from({ length: count }, (_, i) => `w${i}`).join(" ");

	it("opens the form for a question at the 30-word limit", async () => {
		stdin({ questions: [{ ...questions[0], question: words(30) }] });
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await askQuestion({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalled();
	});

	it("rejects questions over 30 words before any session check", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		stdin({
			questions: [
				{ ...questions[0], question: words(31) },
				questions[1],
				{ ...questions[1], header: "Long", question: `  ${words(45)}\n` },
			],
		});

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toBe(
			[
				HEADING,
				"- Layout question: 31 words",
				"- Long question: 45 words",
				FOOTER,
			].join("\n"),
		);
		expect(mockIsLive).not.toHaveBeenCalled();
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("opens the form for a context at the 40-word limit", async () => {
		stdin({ questions: [{ ...questions[0], context: words(40) }] });
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await askQuestion({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalled();
	});

	it("rejects a context over 40 words before any session check", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		stdin({ questions: [{ ...questions[0], context: words(41) }] });

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toBe(
			[HEADING, "- Layout context: 41 words", FOOTER].join("\n"),
		);
		expect(mockIsLive).not.toHaveBeenCalled();
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("reports question and context violations together", async () => {
		stdin({
			questions: [
				{ ...questions[0], question: words(31), context: words(50) },
				{ ...questions[1], context: words(41) },
			],
		});

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toBe(
			[
				HEADING,
				"- Layout question: 31 words",
				"- Layout context: 50 words",
				"- Notify context: 41 words",
				FOOTER,
			].join("\n"),
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("tells Claude to use the built-in tool outside a session", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		stdin({ questions });

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("AskUserQuestion");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("tells Claude to use the built-in tool when disabled", async () => {
		mockLoadConfig.mockReturnValue({ sessions: { askQuestion: false } });
		stdin({ questions });

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("sessions.askQuestion");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("tells Claude to use the built-in tool when the daemon does not know the session", async () => {
		mockIsLive.mockResolvedValue("not-live");
		stdin({ questions });

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(mockIsLive).toHaveBeenCalledWith("s1");
		expect(errored.join("\n")).toContain("session s1 is not live");
		expect(errored.join("\n")).not.toContain("did not respond");
		expect(errored.join("\n")).toContain("AskUserQuestion");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("says the daemon did not respond when it gives no answer", async () => {
		mockIsLive.mockResolvedValue("unreachable");
		stdin({ questions });

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("daemon did not respond in time");
		expect(errored.join("\n")).not.toContain("not live");
		expect(errored.join("\n")).toContain("AskUserQuestion");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("opens the form on Claude", async () => {
		stdin({ questions });
		mockRequestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await askQuestion({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({ title: "Claude is asking 2 questions" }),
		);
	});

	it("sends a question preview and prints the built-in result text", async () => {
		stdin({ questions });
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: {
				"Which layout?": "Grouped",
				"Which events notify?": "Waiting, Merged",
			},
		});

		await askQuestion({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				sessionId: "s1",
				kind: "question",
				body: JSON.stringify({ questions }),
			}),
		);
		expect(logged.at(-1)).toBe(
			'User has answered your questions: "Which layout?"="Grouped", "Which events notify?"="Waiting, Merged". You can now continue with the user\'s answers in mind.',
		);
	});

	it("exits 0 with no answer when a re-run supersedes the question", async () => {
		stdin({ questions });
		mockRequestPreviewDecision.mockResolvedValue("superseded");

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(0)");
		expect(logged.at(-1)).toContain("Superseded by a newer preview");
		expect(logged.join("\n")).not.toContain("User has answered");
	});

	it("prints that the questions were closed without a decision", async () => {
		stdin({ questions });
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			dismissed: true,
		});

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(logged.at(-1)).toContain("Preview closed without a decision");
		expect(errored).toEqual([]);
	});

	it("exits non-zero when the questions are declined", async () => {
		stdin({ questions });
		mockRequestPreviewDecision.mockResolvedValue({ decision: "reject" });

		await expect(askQuestion({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("declined to answer");
	});
});
