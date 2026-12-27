import { existsSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as fsMockModule from "../../../../test/mocks/fsMock";
import { gitResult, gitSyncResult } from "./git";
import { checkDurability, checkDurabilitySync } from "./treeDurability";

vi.mock("node:fs", async () =>
	(
		await vi.importActual<typeof fsMockModule>("../../../../test/mocks/fsMock")
	).fsMock(),
);
vi.mock("./git", () => ({ gitResult: vi.fn(), gitSyncResult: vi.fn() }));

const existsMock = vi.mocked(existsSync);
const gitMock = gitResult as unknown as ReturnType<typeof vi.fn>;
const gitSyncMock = gitSyncResult as unknown as ReturnType<typeof vi.fn>;

type Replies = Record<string, { ok: boolean; out?: string }>;

function reply(replies: Replies, args: string[]) {
	const match = replies[args[0] as string] ?? { ok: false };
	return match.ok
		? { ok: true, out: match.out ?? "" }
		: { ok: false, error: "fatal: not a git repository" };
}

function gitReplies(replies: Replies) {
	gitMock.mockImplementation((_cwd: string, args: string[]) =>
		Promise.resolve(reply(replies, args)),
	);
	gitSyncMock.mockImplementation((_cwd: string, args: string[]) =>
		reply(replies, args),
	);
}

describe("checkDurability", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		existsMock.mockImplementation((path) => !String(path).includes("docs"));
	});

	it("marks a tree that no longer exists as gone, not as landed work", async () => {
		existsMock.mockReturnValue(false);

		expect(await checkDurability("/git/repo-3")).toEqual({
			durable: true,
			gone: true,
		});
		expect(gitMock).not.toHaveBeenCalled();
	});

	it("never reports unpushed commits when the tree state cannot be read", async () => {
		gitReplies({});

		const durability = await checkDurability("/git/broken");

		expect(durability.durable).toBe(false);
		expect(durability.durable === false ? durability.reason : "").not.toContain(
			"unpushed commits",
		);
	});

	it("treats a leftover directory with no .git as holding nothing to land", async () => {
		existsMock.mockImplementation((path) => !String(path).endsWith(".git"));
		gitReplies({});

		expect(await checkDurability("/git/leftover")).toEqual({
			durable: true,
			gone: true,
		});
	});

	it("still holds a tree whose .git link exists but git cannot read", async () => {
		gitReplies({});

		expect(await checkDurability("/git/broken")).toMatchObject({
			durable: false,
			reason: expect.stringContaining("tree state unreadable"),
		});
	});

	it("holds a dirty tree", async () => {
		gitReplies({ status: { ok: true, out: " M src/a.ts" } });

		expect(await checkDurability("/git/repo-2")).toEqual({
			durable: false,
			reason: "uncommitted changes",
		});
	});

	it("is durable once the branch is clean and its upstream has the commits", async () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: true, out: "origin/main" },
			"rev-list": { ok: true, out: "0" },
		});

		expect(await checkDurability("/git/repo-2")).toEqual({ durable: true });
	});

	it("holds a clean tree whose commits are ahead of its upstream and on no remote", async () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: true, out: "origin/main" },
			"rev-list": { ok: true, out: "2" },
			branch: { ok: true, out: "" },
		});

		expect(await checkDurability("/git/repo-2")).toEqual({
			durable: false,
			reason: "unpushed commits",
		});
	});

	it("is durable when a remote branch has HEAD even though the upstream is a different branch", async () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: true, out: "origin/main" },
			"rev-list": { ok: true, out: "1" },
			branch: { ok: true, out: "  origin/staff0rd/fix-ci-audit-advisories" },
		});

		expect(await checkDurability("/git/repo-2")).toEqual({ durable: true });
	});

	it("falls back to the remote-contains probe when the ahead count is unreadable", async () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: true, out: "origin/main" },
			"rev-list": { ok: false },
			branch: { ok: true, out: "  origin/feature" },
		});

		expect(await checkDurability("/git/repo-2")).toEqual({ durable: true });
	});

	it("is durable on an untracked worktree branch whose HEAD is on a remote", async () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: false },
			branch: { ok: true, out: "  origin/main" },
		});

		expect(await checkDurability("/git/repo-2")).toEqual({ durable: true });
	});

	it("holds an untracked worktree branch whose commits are on no remote", async () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: false },
			branch: { ok: true, out: "" },
		});

		expect(await checkDurability("/git/repo-2")).toEqual({
			durable: false,
			reason: "unpushed commits",
		});
	});
	describe("on a phase tree that landed by fast-forwarding an item tree that later rebased", () => {
		const landedPhaseTree = {
			status: { ok: true, out: "" },
			"rev-parse": { ok: false },
			branch: { ok: true, out: "" },
			"symbolic-ref": { ok: true, out: "origin/main" },
			reflog: { ok: true, out: "80531716 commit: fix: phase 3" },
		};

		it("is durable when every commit ahead has a patch-equivalent on the remote default", async () => {
			gitReplies({ ...landedPhaseTree, log: { ok: true, out: "" } });

			expect(await checkDurability("/git/repo-6")).toEqual({ durable: true });
			expect(gitMock).toHaveBeenCalledWith("/git/repo-6", [
				"log",
				"--cherry-pick",
				"--right-only",
				"--no-merges",
				"--format=%H",
				"origin/main...HEAD",
			]);
		});

		it("holds the tree when a commit has no patch-equivalent on the remote default", async () => {
			gitReplies({ ...landedPhaseTree, log: { ok: true, out: "a1b2c3d4" } });

			expect(await checkDurability("/git/repo-6")).toEqual({
				durable: false,
				reason: "unpushed commits",
			});
		});

		it("holds the tree when the patch comparison cannot run", async () => {
			gitReplies({ ...landedPhaseTree, log: { ok: false } });

			expect(await checkDurability("/git/repo-6")).toEqual({
				durable: false,
				reason: "unpushed commits",
			});
		});
	});

	describe("on a PR branch fetched by gh pr checkout with no remote-tracking ref", () => {
		const forkBranch = {
			status: { ok: true, out: "" },
			"rev-parse": { ok: false },
			branch: { ok: true, out: "" },
			"symbolic-ref": { ok: true, out: "refs/heads/fix-poll" },
		};

		it("is durable when the branch tip was stored by a fetch", async () => {
			gitReplies({
				...forkBranch,
				reflog: {
					ok: true,
					out: "f76fc9a7 fetch origin refs/pull/16/head:fix-poll --no-tags: storing ref",
				},
			});

			expect(await checkDurability("/git/repo-7")).toEqual({ durable: true });
		});

		it("holds the tree once a local commit moves the tip past the fetched head", async () => {
			gitReplies({
				...forkBranch,
				reflog: {
					ok: true,
					out: [
						"a1b2c3d4 commit: fix: apply review",
						"f76fc9a7 fetch origin refs/pull/16/head:fix-poll --no-tags: storing ref",
					].join("\n"),
				},
			});

			expect(await checkDurability("/git/repo-7")).toEqual({
				durable: false,
				reason: "unpushed commits",
			});
		});

		it("holds the tree when HEAD is detached", async () => {
			gitReplies({ ...forkBranch, "symbolic-ref": { ok: false } });

			expect(await checkDurability("/git/repo-7")).toEqual({
				durable: false,
				reason: "unpushed commits",
			});
		});
	});
});

describe("checkDurabilitySync", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		existsMock.mockImplementation((path) => !String(path).includes("docs"));
	});

	it("reaches the same verdict as the awaited check on a landed tree", () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: true, out: "origin/main" },
			"rev-list": { ok: true, out: "0" },
		});

		expect(checkDurabilitySync("/git/repo-2")).toEqual({ durable: true });
	});

	it("is durable when a remote branch has HEAD even though the upstream is a different branch", () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: true, out: "origin/main" },
			"rev-list": { ok: true, out: "1" },
			branch: { ok: true, out: "  origin/staff0rd/fix-ci-audit-advisories" },
		});

		expect(checkDurabilitySync("/git/repo-2")).toEqual({ durable: true });
	});

	it("is durable when every commit ahead has a patch-equivalent on the remote default", () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: false },
			branch: { ok: true, out: "" },
			"symbolic-ref": { ok: false },
			log: { ok: true, out: "" },
		});

		expect(checkDurabilitySync("/git/repo-6")).toEqual({ durable: true });
	});

	it("holds a tree with a commit that has no patch-equivalent on the remote default", () => {
		gitReplies({
			status: { ok: true, out: "" },
			"rev-parse": { ok: false },
			branch: { ok: true, out: "" },
			"symbolic-ref": { ok: false },
			log: { ok: true, out: "a1b2c3d4" },
		});

		expect(checkDurabilitySync("/git/repo-6")).toEqual({
			durable: false,
			reason: "unpushed commits",
		});
	});

	it("holds a dirty tree without awaiting anything", () => {
		gitReplies({ status: { ok: true, out: " M src/a.ts" } });

		expect(checkDurabilitySync("/git/repo-2")).toEqual({
			durable: false,
			reason: "uncommitted changes",
		});
	});

	it("never reports unpushed commits when the tree state cannot be read", () => {
		gitReplies({});

		const durability = checkDurabilitySync("/git/broken");

		expect(durability.durable).toBe(false);
		expect(durability.durable === false ? durability.reason : "").not.toContain(
			"unpushed commits",
		);
	});

	it("marks a tree that no longer exists as gone, not as landed work", () => {
		existsMock.mockReturnValue(false);

		expect(checkDurabilitySync("/git/repo-3")).toEqual({
			durable: true,
			gone: true,
		});
		expect(gitSyncMock).not.toHaveBeenCalled();
	});
});
