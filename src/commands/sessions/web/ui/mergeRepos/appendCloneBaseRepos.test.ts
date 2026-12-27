import { describe, expect, it } from "vitest";
import type { HistoricalSession } from "../types";
import { mergeRepos } from "../mergeRepos";
import { findRepo } from "../findRepo";

function entry(
	cwd: string,
	repoGroup?: HistoricalSession["repoGroup"],
	node?: string,
): HistoricalSession {
	return {
		sessionId: `${node ?? "local"}-${cwd}`,
		name: "s",
		project: "p",
		cwd,
		timestamp: "2026-01-01",
		repoGroup,
		node,
	};
}

const keysOf = (repos: { key: string }[]) => repos.map((r) => r.key);

const toolOrigin = "github.com/org/tool";

const base = (...cwds: string[]) => cwds.map((cwd) => ({ cwd }));

describe("mergeRepos with clone.baseDir repos", () => {
	it("appends repos with no sessions after history, sorted by name", () => {
		const history = [entry("/git/zeta"), entry("/git/alpha")];
		expect(
			keysOf(
				mergeRepos("", history, base("/git/mid", "/git/beta", "/git/zeta")),
			),
		).toEqual(["/git/zeta", "/git/alpha", "/git/beta", "/git/mid"]);
	});

	it("skips a repo already listed through a session's repoGroup clone", () => {
		const history = [
			entry("/git/app-2", { origin: "github.com/org/app", clone: "/git/app" }),
		];
		const repos = mergeRepos("", history, base("/git/app", "/git/other"));
		expect(repos).toEqual([
			{
				key: "github.com/org/app",
				origin: "github.com/org/app",
				clones: { "": "/git/app" },
			},
			{ key: "/git/other", clones: { "": "/git/other" } },
		]);
	});

	it("skips the current cwd", () => {
		expect(keysOf(mergeRepos("/git/here", [], base("/git/here")))).toEqual([
			"/git/here",
		]);
	});

	it("adds a base repo with no node to the local node", () => {
		const history = [entry("/git/peer-app", undefined, "peer")];
		expect(mergeRepos("", history, base("/git/app"))).toEqual([
			{
				key: "/git/peer-app",
				origin: undefined,
				clones: { peer: "/git/peer-app" },
			},
			{ key: "/git/app", clones: { "": "/git/app" } },
		]);
	});

	it("lists only history repos when the base dir has none", () => {
		const history = [entry("/git/app")];
		expect(mergeRepos("", history, [])).toEqual(mergeRepos("", history));
	});

	it("joins a base repo to the history repo sharing its origin on another node", () => {
		const history = [
			entry(
				String.raw`C:\git\project-switch`,
				{
					origin: "github.com/staff0rd/project-switch",
					clone: String.raw`C:\git\project-switch`,
				},
				"work-win",
			),
		];
		const repos = mergeRepos("", history, [
			{
				cwd: "/home/u/git/project-switch",
				origin: "github.com/staff0rd/project-switch",
			},
		]);
		expect(repos).toEqual([
			{
				key: "github.com/staff0rd/project-switch",
				origin: "github.com/staff0rd/project-switch",
				clones: {
					"work-win": String.raw`C:\git\project-switch`,
					"": "/home/u/git/project-switch",
				},
			},
		]);
	});

	it("keeps an existing local clone when a base repo on another path shares its origin", () => {
		const history = [
			entry("/mnt/c/git/project-switch", {
				origin: "github.com/staff0rd/project-switch",
				clone: "/mnt/c/git/project-switch",
			}),
		];
		const repos = mergeRepos("", history, [
			{
				cwd: "/home/u/git/project-switch",
				origin: "github.com/staff0rd/project-switch",
			},
		]);
		expect(repos).toEqual([
			{
				key: "github.com/staff0rd/project-switch",
				origin: "github.com/staff0rd/project-switch",
				clones: { "": "/mnt/c/git/project-switch" },
			},
		]);
	});

	it("lists a base repo whose origin matches no history repo on its own", () => {
		const history = [
			entry("/git/app", { origin: "github.com/org/app", clone: "/git/app" }),
		];
		expect(
			keysOf(
				mergeRepos("", history, [
					{ cwd: "/git/tool", origin: "github.com/org/tool" },
				]),
			),
		).toEqual(["github.com/org/app", "github.com/org/tool"]);
	});

	it("lists a linked machine's clone with no history under that machine", () => {
		expect(
			mergeRepos(
				"",
				[],
				[{ cwd: "/mac/tool", origin: toolOrigin, node: "mac" }],
			),
		).toEqual([
			{ key: toolOrigin, origin: toolOrigin, clones: { mac: "/mac/tool" } },
		]);
	});

	it("merges scanned clones of one origin across machines", () => {
		const repos = mergeRepos(
			"",
			[],
			[
				{ cwd: "/git/tool", origin: toolOrigin },
				{ cwd: "/mac/tool", origin: toolOrigin, node: "mac" },
			],
		);
		expect(repos).toEqual([
			{
				key: toolOrigin,
				origin: toolOrigin,
				clones: { "": "/git/tool", mac: "/mac/tool" },
			},
		]);
	});

	it("merges clones whose origins differ only in case", () => {
		const upper = "github.com/Org/tool";
		const expected = (key: string) => [
			{ key, origin: key, clones: { "": "/git/tool", mac: "/mac/tool" } },
		];
		const macScan = { cwd: "/mac/tool", origin: toolOrigin, node: "mac" };

		expect(
			mergeRepos("", [], [{ cwd: "/git/tool", origin: upper }, macScan]),
		).toEqual(expected(upper));
		expect(
			mergeRepos(
				"",
				[entry("/git/tool", { origin: upper, clone: "/git/tool" })],
				[macScan],
			),
		).toEqual(expected(upper));
	});

	it("records the same path on two machines under each machine", () => {
		const history = [
			entry("/git/tool", { origin: toolOrigin, clone: "/git/tool" }),
		];
		const other = "github.com/org/other";
		const repos = mergeRepos("", history, [
			{ cwd: "/git/tool", origin: toolOrigin },
			{ cwd: "/git/tool", origin: toolOrigin, node: "mac" },
			{ cwd: "/git/tool", origin: other, node: "pc" },
		]);
		expect(repos).toEqual([
			{
				key: toolOrigin,
				origin: toolOrigin,
				clones: { "": "/git/tool", mac: "/git/tool" },
			},
			{ key: other, origin: other, clones: { pc: "/git/tool" } },
		]);
		expect(findRepo(repos, "/git/tool", "pc")?.origin).toBe(other);
		expect(findRepo(repos, "/git/tool", "mac")?.origin).toBe(toolOrigin);
	});

	it("keys the current cwd by its scanned origin", () => {
		const repos = mergeRepos(
			"/git/tool",
			[],
			[
				{ cwd: "/git/tool", origin: toolOrigin },
				{ cwd: "/mac/tool", origin: toolOrigin, node: "mac" },
			],
		);
		expect(repos).toEqual([
			{
				key: toolOrigin,
				origin: toolOrigin,
				clones: { "": "/git/tool", mac: "/mac/tool" },
			},
		]);
	});

	it("lists a scanned clone whose old sessions are marked missing", () => {
		const history = [{ ...entry("/git/back"), cwdMissing: true }];
		expect(keysOf(mergeRepos("", history, base("/git/back")))).toEqual([
			"/git/back",
		]);
	});
});
