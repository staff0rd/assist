import { describe, expect, it, vi } from "vitest";
import { spawnClaude } from "./spawnClaude";
import { spawnPty } from "./spawnPty";

vi.mock("./spawnPty", () => ({
	spawnPty: vi.fn(() => ({ fake: "pty" })),
}));

vi.mock("./ensureHooksSettings", () => ({
	ensureHooksSettings: vi.fn(() => "/hooks.json"),
}));

const spawnPtyMock = spawnPty as unknown as ReturnType<typeof vi.fn>;

describe("spawnClaude", () => {
	it("resumes a session", () => {
		spawnClaude({ resumeSessionId: "abc-123", cwd: "/repo" });

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["claude", "--settings", "/hooks.json", "--resume", "abc-123"],
			"/repo",
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("appends the nudge prompt when resuming with a prompt", () => {
		spawnClaude({
			resumeSessionId: "abc-123",
			prompt: "Continue from where you left off.",
			cwd: "/repo",
		});

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"claude",
				"--settings",
				"/hooks.json",
				"--resume",
				"abc-123",
				"Continue from where you left off.",
			],
			"/repo",
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("starts a fresh session with a prompt", () => {
		spawnClaude({ prompt: "Do the thing" });

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["claude", "--settings", "/hooks.json", "Do the thing"],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("launches on the chosen model", () => {
		spawnClaude({ prompt: "Do the thing", model: "opus" });

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"claude",
				"--settings",
				"/hooks.json",
				"--model",
				"opus",
				"Do the thing",
			],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it.each([
		["a fresh session", {}, []],
		["a resumed session", { resumeSessionId: "c1" }, ["--resume", "c1"]],
	])(
		"delivers a prompt opening with a dash as text to %s",
		(_n, opts, args) => {
			spawnClaude({ prompt: "- one", ...opts });

			expect(spawnPtyMock).toHaveBeenLastCalledWith(
				["claude", "--settings", "/hooks.json", ...args, "--", "- one"],
				undefined,
				undefined,
				{ ASSIST_HARNESS: "claude" },
			);
		},
	);

	it("starts a bare session with no options", () => {
		spawnClaude();

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["claude", "--settings", "/hooks.json"],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("assigns the claude conversation id up front for a fresh session", () => {
		spawnClaude({ prompt: "Do the thing", claudeSessionId: "conv-1" });

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"claude",
				"--settings",
				"/hooks.json",
				"--session-id",
				"conv-1",
				"Do the thing",
			],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("ignores claudeSessionId when resuming, which already pins the transcript", () => {
		spawnClaude({ resumeSessionId: "abc-123", claudeSessionId: "conv-1" });

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["claude", "--settings", "/hooks.json", "--resume", "abc-123"],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("appends a system prompt file and starts in auto mode", () => {
		spawnClaude({
			prompt: "make it pop",
			appendSystemPromptFile: "/design-system-prompt.md",
			auto: true,
		});

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"claude",
				"--settings",
				"/hooks.json",
				"--append-system-prompt-file",
				"/design-system-prompt.md",
				"--permission-mode",
				"auto",
				"make it pop",
			],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("appends a system prompt file with no prompt", () => {
		spawnClaude({
			appendSystemPromptFile: "/design-system-prompt.md",
			auto: true,
		});

		expect(spawnPtyMock).toHaveBeenCalledWith(
			[
				"claude",
				"--settings",
				"/hooks.json",
				"--append-system-prompt-file",
				"/design-system-prompt.md",
				"--permission-mode",
				"auto",
			],
			undefined,
			undefined,
			{ ASSIST_HARNESS: "claude" },
		);
	});

	it("passes the daemon session id so the status hooks can target it", () => {
		spawnClaude({ prompt: "Do the thing", sessionId: "7" });

		expect(spawnPtyMock).toHaveBeenCalledWith(
			["claude", "--settings", "/hooks.json", "Do the thing"],
			undefined,
			"7",
			{ ASSIST_HARNESS: "claude" },
		);
	});
});
