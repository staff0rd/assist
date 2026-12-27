import { execFileSync } from "node:child_process";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as childProcessMockModule from "../../test/mocks/childProcessMock";

const mockExecFileSync = vi.mocked(execFileSync);
const mockReviewPr = vi.fn();
const mockMoveToPrCheckoutTree = vi.fn();
const mockSpawnClaude = vi.fn((_prompt: string, _options?: unknown) => ({
	done: Promise.resolve(0),
}));
const mockEmitActivity = vi.fn();

vi.mock("node:child_process", async () =>
	(
		await vi.importActual<typeof childProcessMockModule>(
			"../../test/mocks/childProcessMock",
		)
	).childProcessMock(),
);

vi.mock("../../shared/emitActivity", () => ({
	emitActivity: (...args: unknown[]) => mockEmitActivity(...args),
}));

vi.mock("../../shared/spawnClaude", () => ({
	spawnClaude: (prompt: string, options?: unknown) =>
		mockSpawnClaude(prompt, options),
}));

const mockSpawnCodex = vi.fn((_prompt: string, _options?: unknown) => ({
	done: Promise.resolve(0),
}));
vi.mock("../../shared/spawnCodex", () => ({
	spawnCodex: (prompt: string, options?: unknown) =>
		mockSpawnCodex(prompt, options),
}));

const state = vi.hoisted(() => ({ missing: new Set<string>() }));
vi.mock("../../shared/harnessAdapters/detectHarness", () => ({
	detectHarness: (kind: string) =>
		state.missing.has(kind)
			? {
					supported: false,
					reason: `${kind} is not installed`,
					remediation: `install ${kind}`,
				}
			: { supported: true },
}));

vi.mock("./moveToPrCheckoutTree", () => ({
	moveToPrCheckoutTree: () => mockMoveToPrCheckoutTree(),
}));

vi.mock("../../shared/findRepoRoot", () => ({
	findRepoRoot: () => "/repo",
}));

vi.mock("./reviewPr", () => ({
	reviewPr: (...args: unknown[]) => mockReviewPr(...args),
}));

const mockRunHighLevelReview = vi.fn();
vi.mock("./highLevel/runHighLevelReview", () => ({
	runHighLevelReview: (...args: unknown[]) => mockRunHighLevelReview(...args),
}));

const mockExit = vi.spyOn(process, "exit").mockImplementation(() => {
	throw new Error("process.exit");
});
const mockError = vi.spyOn(console, "error").mockImplementation(() => {});

import { review } from "./review";

beforeEach(() => {
	vi.clearAllMocks();
	state.missing.clear();
	mockExecFileSync.mockReset();
});

describe("review", () => {
	describe("when a PR number is given", () => {
		it("should check out the PR before reviewing", async () => {
			await review({ number: "123" });

			expect(mockExecFileSync).toHaveBeenCalledWith(
				"gh",
				["pr", "checkout", "123"],
				{ stdio: "inherit" },
			);
			expect(mockReviewPr).toHaveBeenCalledWith("/repo", { number: "123" });
		});

		it("should route the checkout through the worktree allocator", async () => {
			await review({ number: "123" });

			expect(mockMoveToPrCheckoutTree).toHaveBeenCalled();
		});
	});

	describe("when the checkout fails", () => {
		it("should abort without reviewing", async () => {
			mockExecFileSync.mockImplementation(() => {
				throw new Error("gh failed");
			});

			await expect(review({ number: "123" })).rejects.toThrow("process.exit");
			expect(mockExit).toHaveBeenCalledWith(1);
			expect(mockReviewPr).not.toHaveBeenCalled();
		});
	});

	describe("when no PR number is given", () => {
		it("should review the current branch's PR without checking out", async () => {
			await review();

			expect(mockExecFileSync).not.toHaveBeenCalled();
			expect(mockReviewPr).toHaveBeenCalledWith("/repo", {});
		});

		it("should stay in the tree it was invoked in", async () => {
			await review();

			expect(mockMoveToPrCheckoutTree).not.toHaveBeenCalled();
		});
	});

	describe("when --apply is combined with --refine", () => {
		it("should reject", async () => {
			await expect(review({ apply: true, refine: true })).rejects.toThrow(
				"process.exit",
			);
			expect(mockExit).toHaveBeenCalledWith(1);
			expect(mockReviewPr).not.toHaveBeenCalled();
		});
	});

	describe("when --backlog is combined with --refine", () => {
		it("should reject", async () => {
			await expect(review({ backlog: true, refine: true })).rejects.toThrow(
				"process.exit",
			);
			expect(mockExit).toHaveBeenCalledWith(1);
			expect(mockReviewPr).not.toHaveBeenCalled();
		});
	});

	describe("when --backlog is combined with --apply", () => {
		it("should reject", async () => {
			await expect(review({ backlog: true, apply: true })).rejects.toThrow(
				"process.exit",
			);
			expect(mockExit).toHaveBeenCalledWith(1);
			expect(mockReviewPr).not.toHaveBeenCalled();
		});
	});

	describe("when --reuse-slices is combined with --force", () => {
		it("should reject", async () => {
			await expect(
				review({ highLevel: true, reuseSlices: true, force: true }),
			).rejects.toThrow("process.exit");
			expect(mockExit).toHaveBeenCalledWith(1);
		});
	});

	describe("when --reuse-slices is given without --high-level", () => {
		it("should reject", async () => {
			await expect(review({ reuseSlices: true })).rejects.toThrow(
				"process.exit",
			);
			expect(mockExit).toHaveBeenCalledWith(1);
		});
	});

	describe("when --backlog is given alone", () => {
		it("should review", async () => {
			await review({ backlog: true });

			expect(mockReviewPr).toHaveBeenCalledWith("/repo", { backlog: true });
		});
	});

	describe("when --checkout-only is given with a PR number", () => {
		it("should check the PR out without reviewing", async () => {
			await review({ checkoutOnly: true, number: "123" });

			expect(mockExecFileSync).toHaveBeenCalledWith(
				"gh",
				["pr", "checkout", "123"],
				{ stdio: "inherit" },
			);
			expect(mockReviewPr).not.toHaveBeenCalled();
		});

		it("should route the checkout through the worktree allocator", async () => {
			await review({ checkoutOnly: true, number: "123" });

			expect(mockMoveToPrCheckoutTree).toHaveBeenCalled();
		});

		it("should start an idle auto-mode Claude session with no prompt", async () => {
			await review({ checkoutOnly: true, number: "123" });

			const [prompt, options] = mockSpawnClaude.mock.calls[0];
			expect(prompt).toBe("");
			expect(options).toMatchObject({
				allowEdits: true,
				sessionId: expect.any(String),
			});
		});

		it("should start the session on the selected harness without Claude", async () => {
			await review({ checkoutOnly: true, number: "123", harness: "codex" });

			expect(mockSpawnClaude).not.toHaveBeenCalled();
			expect(mockSpawnCodex).toHaveBeenCalledWith("", {
				cwd: process.cwd(),
				sandbox: "workspace-write",
			});
			expect(mockEmitActivity).toHaveBeenCalledWith({
				kind: "command",
				name: "review",
				harness: "codex",
			});
		});

		it("should exit with the reasons before checking out when the harness is unavailable", async () => {
			state.missing.add("codex");

			await review({ checkoutOnly: true, number: "123", harness: "codex" });

			expect(mockExecFileSync).not.toHaveBeenCalled();
			expect(mockSpawnCodex).not.toHaveBeenCalled();
			expect(mockError).toHaveBeenCalledWith(
				expect.stringContaining("PR checkout session is unavailable on Codex"),
			);
			expect(process.exitCode).toBe(1);
			process.exitCode = undefined;
		});

		it("should announce the activity under the spawned session's id so the card stays alive", async () => {
			await review({ checkoutOnly: true, number: "123" });

			const { sessionId } = mockSpawnClaude.mock.calls[0][1] as {
				sessionId: string;
			};
			expect(mockEmitActivity).toHaveBeenCalledWith({
				kind: "command",
				name: "review",
				claudeSessionId: sessionId,
			});
		});
	});

	describe("when --high-level is given with a PR number outside a Claude session", () => {
		beforeEach(() => {
			vi.stubEnv("CLAUDECODE", undefined);
			vi.stubEnv("ASSIST_HARNESS", undefined);
		});
		afterEach(() => {
			vi.unstubAllEnvs();
		});

		it("should check the PR out through the worktree allocator", async () => {
			await review({ highLevel: true, number: "123" });

			expect(mockExecFileSync).toHaveBeenCalledWith(
				"gh",
				["pr", "checkout", "123"],
				{ stdio: "inherit" },
			);
			expect(mockMoveToPrCheckoutTree).toHaveBeenCalled();
		});

		it("should start an auto-mode Claude session running /review-high-level instead of opening the checklist", async () => {
			await review({ highLevel: true, number: "123" });

			const [prompt, options] = mockSpawnClaude.mock.calls[0];
			expect(prompt).toBe("/review-high-level 123");
			expect(options).toMatchObject({
				allowEdits: true,
				sessionId: expect.any(String),
			});
			expect(mockRunHighLevelReview).not.toHaveBeenCalled();
		});

		it("should pass --force through to the skill", async () => {
			await review({ highLevel: true, number: "123", force: true });

			expect(mockSpawnClaude.mock.calls[0][0]).toBe(
				"/review-high-level 123 --force",
			);
		});

		it("should refuse Codex, which never sees the review command exit", async () => {
			await review({ highLevel: true, number: "123", harness: "codex" });

			expect(mockSpawnClaude).not.toHaveBeenCalled();
			expect(mockSpawnCodex).not.toHaveBeenCalled();
			expect(mockError).toHaveBeenCalledWith(
				expect.stringContaining("High-level review is unavailable on Codex"),
			);
			expect(process.exitCode).toBe(1);
			process.exitCode = undefined;
		});
	});

	describe("when --high-level is given with a PR number inside a Claude session", () => {
		beforeEach(() => {
			vi.stubEnv("CLAUDECODE", "1");
		});
		afterEach(() => {
			vi.unstubAllEnvs();
		});

		it("should check the PR out and open the checklist without spawning Claude", async () => {
			await review({ highLevel: true, number: "123" });

			expect(mockMoveToPrCheckoutTree).toHaveBeenCalled();
			expect(mockRunHighLevelReview).toHaveBeenCalledWith("123", {
				force: undefined,
			});
			expect(mockSpawnClaude).not.toHaveBeenCalled();
		});
	});

	describe("when --high-level is a daemon-run deferred command outside a Claude session", () => {
		beforeEach(() => {
			vi.stubEnv("CLAUDECODE", undefined);
			vi.stubEnv("ASSIST_HARNESS", undefined);
			vi.stubEnv("ASSIST_DEFERRED_RUN", "1");
		});
		afterEach(() => {
			vi.unstubAllEnvs();
		});

		it("should open the checklist in place instead of launching a harness", async () => {
			await review({ highLevel: true, number: "123" });

			expect(mockRunHighLevelReview).toHaveBeenCalledWith("123", {
				force: undefined,
			});
			expect(mockSpawnClaude).not.toHaveBeenCalled();
			expect(mockSpawnCodex).not.toHaveBeenCalled();
		});

		it("should pass --reuse-slices through to the checklist", async () => {
			await review({ highLevel: true, number: "123", reuseSlices: true });

			expect(mockRunHighLevelReview).toHaveBeenCalledWith("123", {
				reuseSlices: true,
			});
			expect(mockSpawnClaude).not.toHaveBeenCalled();
		});

		it("should not refuse a Codex harness it never launches", async () => {
			await review({ highLevel: true, number: "123", harness: "codex" });

			expect(mockRunHighLevelReview).toHaveBeenCalled();
			expect(process.exitCode).toBeUndefined();
		});
	});

	describe("when --checkout-only is given without a PR number", () => {
		it("should reject", async () => {
			await expect(review({ checkoutOnly: true })).rejects.toThrow(
				"process.exit",
			);
			expect(mockExit).toHaveBeenCalledWith(1);
			expect(mockError).toHaveBeenCalledWith(
				"Error: --checkout-only requires a PR number.",
			);
			expect(mockSpawnClaude).not.toHaveBeenCalled();
		});
	});

	describe.each(["refine", "apply", "backlog", "submit"] as const)(
		"when --checkout-only is combined with --%s",
		(flag) => {
			it("should reject", async () => {
				await expect(
					review({ checkoutOnly: true, number: "123", [flag]: true }),
				).rejects.toThrow("process.exit");
				expect(mockExit).toHaveBeenCalledWith(1);
				expect(mockError).toHaveBeenCalledWith(
					"Error: --checkout-only cannot be combined with --refine, --apply, --backlog or --submit.",
				);
				expect(mockExecFileSync).not.toHaveBeenCalled();
				expect(mockSpawnClaude).not.toHaveBeenCalled();
			});
		},
	);
});
