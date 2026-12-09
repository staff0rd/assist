import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockRequestPreviewDecision = vi.fn();
const mockReadStdin = vi.fn();
const mockLoadConfig = vi.fn();
const mockIsLive = vi.fn();

vi.mock("./sessions/shared/daemonCheckSession", () => ({
	daemonCheckSession: (id: string) => mockIsLive(id),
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

import { askCheck } from "./askCheck";

const check = {
	title: "PIN shows on the Mac",
	before: ["Restart both daemons"],
	steps: ["Run `assist docs unlock`", "The PIN appears on the Mac"],
	changed: "The docs PIN goes to the controlling node.",
};

function stdin(value: unknown) {
	mockReadStdin.mockResolvedValue(Buffer.from(JSON.stringify(value)));
}

describe("askCheck", () => {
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
		mockIsLive.mockResolvedValue({ liveness: "live" });
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("rejects a check with no steps before opening the pane", async () => {
		stdin({ title: "x", steps: [] });

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("at least 1 step");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("names every over-limit field before any session check", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		stdin({
			title: "t".repeat(61),
			steps: ["s", "s", "s", "s".repeat(91), "s"],
			before: ["a", "b", "c", "d", "e"],
			changed: "c".repeat(161),
		});

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toBe(
			[
				"Error: the check is over its limits (backticked code is not counted):",
				"- title: 61 characters (max 60)",
				"- steps: 5 items (max 4)",
				"- steps[4]: 91 characters (max 90)",
				"- before: 5 items (max 4)",
				"- changed: 161 characters (max 160)",
				"Shorten these fields and re-run assist ask-check.",
			].join("\n"),
		);
		expect(mockIsLive).not.toHaveBeenCalled();
	});

	it("accepts a check exactly at every limit", async () => {
		stdin({
			title: "t".repeat(60),
			steps: Array.from({ length: 4 }, () => "s".repeat(90)),
			before: ["a", "b", "c", "d"],
			changed: "c".repeat(160),
		});
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: { result: "works" },
		});

		await askCheck({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalled();
	});

	it("does not count backticked code toward the step limit", async () => {
		stdin({
			title: "Download is throttled",
			steps: [
				"Run `curl --limit-rate 20k -o /dev/null https://proof.ovh.net/files/100Mb.dat`",
				`Run \`${"x".repeat(200)}\` then ${"s".repeat(80)}`,
			],
		});
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: { result: "works" },
		});

		await askCheck({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalled();
	});

	it("still counts prose around backticked code", async () => {
		stdin({ title: "t", steps: [`Run \`ls\` ${"s".repeat(86)}`] });

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("- steps[1]: 91 characters (max 90)");
	});

	it("rejects commands, URLs and flags outside backticks", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		stdin({
			title: "Download is throttled",
			steps: [
				"Run curl --limit-rate 20k -o /dev/null https://proof.ovh.net/files/100Mb.dat",
				"Open www.example.com and re-run the check",
				"Run `assist docs unlock` and open [the board](http://localhost:3000)",
			],
		});

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toBe(
			[
				"Error: these steps hold a command, URL or flag outside backticks:",
				"- steps[1]: --limit-rate, -o, https://proof.ovh.net/files/100Mb.dat",
				"- steps[2]: www.example.com",
				"Wrap each whole command in backticks (`like this`) so the user can copy it, and re-run assist ask-check.",
			].join("\n"),
		);
		expect(mockIsLive).not.toHaveBeenCalled();
	});

	it.each([
		[
			"outside a session",
			() => vi.stubEnv("ASSIST_SESSION", ""),
			"not running in an assist session",
		],
		[
			"when disabled",
			() =>
				mockLoadConfig.mockReturnValue({ sessions: { askQuestion: false } }),
			"sessions.askQuestion",
		],
		[
			"when the daemon does not know the session",
			() => mockIsLive.mockResolvedValue({ liveness: "not-live" }),
			"session s1 is not live",
		],
		[
			"when the daemon does not answer",
			() => mockIsLive.mockResolvedValue({ liveness: "unreachable" }),
			"daemon did not respond in time",
		],
	])("tells Claude to ask in chat %s", async (_, arrange, message) => {
		arrange();
		stdin(check);

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain(message);
		expect(errored.join("\n")).toContain("in chat");
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it("does not call a session not live when the daemon does not answer", async () => {
		mockIsLive.mockResolvedValue({ liveness: "unreachable" });
		stdin(check);

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).not.toContain("not live");
	});

	it("refuses a session on a backlog phase other than Review", async () => {
		mockIsLive.mockResolvedValue({
			liveness: "live",
			backlogPhase: {
				itemId: 2211,
				phase: 1,
				phaseName: "Plan",
				totalPhases: 3,
			},
		});
		stdin(check);

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		const message = errored.join("\n");
		expect(message).toContain("raised only in the item's Review phase");
		expect(message).toContain(
			'assist backlog update-phase a2211 1 --add-check "<check>"',
		);
		expect(mockRequestPreviewDecision).not.toHaveBeenCalled();
	});

	it.each([
		[
			"on the item's Review phase",
			{ itemId: 2211, phase: 3, phaseName: "Review", totalPhases: 3 },
		],
		["not on a backlog phase", undefined],
	])("opens the pane for a session %s", async (_, backlogPhase) => {
		mockIsLive.mockResolvedValue({ liveness: "live", backlogPhase });
		stdin(check);
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: { result: "works" },
		});

		await askCheck({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalled();
	});

	it("sends a check preview and prints the result with the note", async () => {
		stdin(check);
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: { result: "doesn't work", note: "PIN showed on work-wsl" },
		});

		await askCheck({ json: "-" });

		expect(mockRequestPreviewDecision).toHaveBeenCalledWith(
			expect.objectContaining({
				sessionId: "s1",
				kind: "check",
				title: check.title,
			}),
		);
		expect(
			JSON.parse(mockRequestPreviewDecision.mock.calls[0][0].body),
		).toEqual(check);
		expect(logged.at(-1)).toBe(
			'Manual check "PIN shows on the Mac": doesn\'t work\nNote: PIN showed on work-wsl',
		);
	});

	it("prints only the result when no note is given", async () => {
		stdin(check);
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "approve",
			answers: { result: "works" },
		});

		await askCheck({ json: "-" });

		expect(logged.at(-1)).toBe('Manual check "PIN shows on the Mac": works');
	});

	it("exits non-zero when the user dismisses the check", async () => {
		stdin(check);
		mockRequestPreviewDecision.mockResolvedValue({ decision: "reject" });

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("dismissed the manual check");
		expect(errored.join("\n")).not.toContain("Note:");
	});

	it("prints the note when the user dismisses the check with one", async () => {
		stdin(check);
		mockRequestPreviewDecision.mockResolvedValue({
			decision: "reject",
			answers: { note: "No Mac to hand" },
		});

		await expect(askCheck({ json: "-" })).rejects.toThrow("process.exit(1)");
		expect(errored.join("\n")).toContain("dismissed the manual check");
		expect(errored.join("\n")).toContain("Note: No Mac to hand");
	});
});
