import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolvePinnedCwd } from "./resolvePinnedCwd";

const location = vi.hoisted(() => ({
	current: {} as { cwd?: string; cloneTarget?: string },
}));

vi.mock("../../../backlog/resolveRepoLocation", () => ({
	resolveRepoLocation: () => location.current,
}));
vi.mock("../../../../shared/loadConfig", () => ({
	loadConfig: () => ({ clone: { baseDir: "/Users/me/git" } }),
}));
vi.mock("../../shared/resolveNodeName", () => ({
	resolveNodeName: () => "mac",
}));
vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

beforeEach(() => {
	location.current = {};
});

describe("resolvePinnedCwd", () => {
	it("leaves an unpinned create alone", () => {
		const data = { type: "create", cwd: "/x" };
		expect(resolvePinnedCwd(data)).toBeUndefined();
		expect(data).toEqual({ type: "create", cwd: "/x" });
	});

	it("starts a pinned create in this node's own clone", () => {
		location.current = { cwd: "/Users/me/git/app" };
		const data: Record<string, unknown> = {
			type: "create",
			pinnedOrigin: "github.com/me/app",
		};
		expect(resolvePinnedCwd(data)).toBeUndefined();
		expect(data).toEqual({ type: "create", cwd: "/Users/me/git/app" });
	});

	it("fails when the repo isn't cloned here", () => {
		location.current = { cloneTarget: "/Users/me/git/app" };
		expect(
			resolvePinnedCwd({ type: "create", pinnedOrigin: "github.com/me/app" }),
		).toBe(
			"github.com/me/app isn't cloned on mac (expected /Users/me/git/app). This repo only runs on mac.",
		);
	});
});
