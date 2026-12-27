// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HistoricalSession, NodesState } from "../types";
import { useCloneBaseRepos } from "./useCloneBaseRepos";

type LinkState = NodesState["links"][number]["state"];

const history: HistoricalSession[] = [];
const fetchMock = vi.fn<(url: string) => Promise<Response>>();

const nodesWith = (links: Record<string, LinkState>): NodesState => ({
	local: "wsl",
	links: Object.entries(links).map(([name, state]) => ({
		name,
		url: `http://${name}`,
		state,
	})),
});

function nodeOf(url: string): string {
	return new URL(url, "http://host").searchParams.get("node") ?? "local";
}

const requestedNodes = () => fetchMock.mock.calls.map(([url]) => nodeOf(url));

const render = (nodes: NodesState | null) =>
	renderHook(
		(props: { nodes: NodesState | null }) =>
			useCloneBaseRepos(history, props.nodes),
		{ initialProps: { nodes } },
	);

const cwds = (repos: { cwd: string }[]) => repos.map((repo) => repo.cwd);

describe("useCloneBaseRepos", () => {
	beforeEach(() => {
		fetchMock.mockReset();
		fetchMock.mockImplementation(async (url) => {
			const node = nodeOf(url);
			return Response.json({
				repos: [{ name: "app", cwd: `/${node}/app`, origin: "host/app" }],
			});
		});
		vi.stubGlobal("fetch", fetchMock);
	});

	afterEach(() => vi.unstubAllGlobals());

	it("scans the serving machine and each connected machine", async () => {
		const { result } = render(
			nodesWith({ mac: "connected", pc: "disconnected" }),
		);

		await waitFor(() =>
			expect(result.current).toEqual([
				{ cwd: "/local/app", origin: "host/app", node: undefined },
				{ cwd: "/mac/app", origin: "host/app", node: "mac" },
			]),
		);
		expect(requestedNodes()).toEqual(["local", "mac"]);
	});

	it.each([
		["errors", () => Promise.reject(new Error("unreachable"))],
		[
			"answers with a failure",
			() => Promise.resolve(new Response("", { status: 502 })),
		],
	])("keeps the other machines' repos when one %s", async (_, fail) => {
		const succeed = fetchMock.getMockImplementation();
		fetchMock.mockImplementation((url) =>
			nodeOf(url) === "mac" || !succeed ? fail() : succeed(url),
		);
		const { result } = render(nodesWith({ mac: "connected", pc: "connected" }));

		await waitFor(() =>
			expect(cwds(result.current)).toEqual(["/local/app", "/pc/app"]),
		);
	});

	it("refetches when a link connects and keeps its repos when it drops", async () => {
		const { result, rerender } = render(nodesWith({ mac: "connecting" }));
		await waitFor(() => expect(cwds(result.current)).toEqual(["/local/app"]));

		rerender({ nodes: nodesWith({ mac: "connected" }) });
		await waitFor(() =>
			expect(cwds(result.current)).toEqual(["/local/app", "/mac/app"]),
		);

		rerender({ nodes: nodesWith({ mac: "disconnected" }) });
		expect(cwds(result.current)).toEqual(["/local/app", "/mac/app"]);

		rerender({ nodes: nodesWith({}) });
		expect(cwds(result.current)).toEqual(["/local/app"]);
	});
});
