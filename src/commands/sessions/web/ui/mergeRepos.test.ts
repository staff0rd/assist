import { describe, expect, it } from "vitest";
import type { HistoricalSession } from "./types";
import { findRepo } from "./findRepo";
import { mergeRepos, preferredClone } from "./mergeRepos";
import { resolveSelectedNode } from "./App/AppShell/useAppShell/useRepoSelection/resolveSelectedNode";

const origin = "github.com/org/app";

function entry(
	cwd: string,
	node?: string,
	repoOrigin: string | undefined = origin,
): HistoricalSession {
	return {
		sessionId: `${node ?? "local"}-${cwd}`,
		name: "s",
		project: "p",
		cwd,
		timestamp: "2026-01-01",
		repoGroup: repoOrigin ? { origin: repoOrigin, clone: cwd } : undefined,
		node,
	};
}

const windowsClone = String.raw`C:\git\app`;
const history = [
	entry("/git/app"),
	entry(windowsClone, "pc-windows"),
	entry(String.raw`C:\git\only-windows`, "pc-windows", "github.com/org/win"),
];

describe("mergeRepos", () => {
	it("lists each origin once with its clone on every node", () => {
		expect(mergeRepos("", history)).toEqual([
			{
				key: origin,
				origin,
				clones: { "": "/git/app", "pc-windows": windowsClone },
			},
			{
				key: "github.com/org/win",
				origin: "github.com/org/win",
				clones: { "pc-windows": String.raw`C:\git\only-windows` },
			},
		]);
	});

	it("displays the clone on the preferred node, falling back to local", () => {
		const [app, win] = mergeRepos("", history);
		expect(preferredClone(app, "pc-windows")).toBe(windowsClone);
		expect(preferredClone(app, "mac")).toBe("/git/app");
		expect(preferredClone(win, "")).toBe(String.raw`C:\git\only-windows`);
	});
});

describe("mergeRepos path spellings", () => {
	it("treats both slash spellings of a Windows clone as one repo", () => {
		const session = entry(windowsClone, "pc-windows");
		const repos = mergeRepos(
			"",
			[{ ...session, repoGroup: { origin, clone: "C:/git/app" } }],
			[{ cwd: windowsClone, origin, node: "pc-windows" }],
		);
		expect(repos).toEqual([
			{ key: origin, origin, clones: { "pc-windows": windowsClone } },
		]);
		for (const cwd of ["C:/git/app", windowsClone]) {
			expect(findRepo(repos, cwd)).toBe(repos[0]);
			expect(findRepo(repos, cwd, "pc-windows")).toBe(repos[0]);
		}
	});

	it("compares POSIX paths exactly", () => {
		const repos = mergeRepos("", [entry(String.raw`/git/a\b`)]);
		expect(findRepo(repos, String.raw`/git/a\b`)).toBe(repos[0]);
		expect(findRepo(repos, "/git/a/b")).toBeUndefined();
	});
});

describe("resolveSelectedNode", () => {
	const repos = mergeRepos("", history);

	it("keeps a pinned node", () => {
		expect(
			resolveSelectedNode(repos, { cwd: windowsClone, node: "pc-windows" }, ""),
		).toBe("pc-windows");
	});

	it("finds the node owning an unpinned clone", () => {
		expect(resolveSelectedNode(repos, { cwd: windowsClone }, "")).toBe(
			"pc-windows",
		);
		expect(resolveSelectedNode(repos, { cwd: "/git/app" }, "pc-windows")).toBe(
			"",
		);
	});

	it("treats an unknown cwd as local", () => {
		expect(resolveSelectedNode(repos, { cwd: "/tmp/new" }, "pc-windows")).toBe(
			"",
		);
	});
});
