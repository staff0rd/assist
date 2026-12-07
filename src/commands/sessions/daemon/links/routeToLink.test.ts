import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionClient } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { NodeLink } from "./NodeLink";
import { routeToLink } from "./routeToLink";

const pins = vi.hoisted(() => new Map<string, string>());

vi.mock("./readSessionPin", () => ({
	readSessionPin: (cwd: string) => pins.get(cwd),
}));
vi.mock("../../../backlog/getCurrentOrigin", () => ({
	getCurrentOrigin: (cwd: string) =>
		cwd.startsWith("/home/me/git/") ? "github.com/me/app" : `local:${cwd}`,
}));
vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

type Msg = Record<string, unknown>;

function setup(linked: string[]) {
	const routed: { node: string; data: Msg }[] = [];
	const links = new Map(
		linked.map((node) => [
			node,
			{
				route: (_c: SessionClient, data: Msg) => routed.push({ node, data }),
			} as unknown as NodeLink,
		]),
	);
	const received: Msg[] = [];
	const client: SessionClient = { send: (d) => received.push(JSON.parse(d)) };
	const route = (data: Msg) => routeToLink(links, "pc-wsl", client, data);
	return { routed, received, route };
}

beforeEach(() => {
	pins.clear();
	vi.mocked(daemonLog).mockClear();
});

describe("routeToLink with sessions.node", () => {
	it("redirects an unnamed create to the pinned node by origin", () => {
		pins.set("/home/me/git/app", "mac");
		const { routed, route } = setup(["mac"]);
		expect(
			route({ type: "create", cwd: "/home/me/git/app", traceId: "t1" }),
		).toBe(true);
		expect(routed).toEqual([
			{
				node: "mac",
				data: {
					type: "create",
					node: "mac",
					traceId: "t1",
					pinnedOrigin: "github.com/me/app",
				},
			},
		]);
		expect(daemonLog).toHaveBeenCalledWith(
			"create (cwd=/home/me/git/app) requested on pc-wsl, pinned to mac by sessions.node trace=t1",
		);
	});

	it("redirects a create that names another node", () => {
		pins.set("/home/me/git/app", "mac");
		const { routed, route } = setup(["mac", "pc-windows"]);
		route({
			type: "create-assist",
			cwd: "/home/me/git/app",
			node: "pc-windows",
			launchedFrom: "4",
		});
		expect(routed).toHaveLength(1);
		expect(routed[0].node).toBe("mac");
		expect(routed[0].data.launchedFrom).toBeUndefined();
		expect(routed[0].data.traceId).toEqual(expect.any(String));
	});

	it("keeps a create local when this node is the pinned one", () => {
		pins.set("/home/me/git/app", "pc-wsl");
		const { routed, route } = setup(["pc-windows"]);
		const data = {
			type: "create-run",
			cwd: "/home/me/git/app",
			node: "pc-windows",
		};
		expect(route(data)).toBe(false);
		expect(routed).toEqual([]);
		expect(data).toMatchObject({ cwd: "/home/me/git/app", node: "pc-wsl" });
	});

	it("passes through a create already on the pinned node", () => {
		pins.set("/home/me/git/app", "mac");
		const { routed, route } = setup(["mac"]);
		route({ type: "resume", cwd: "/home/me/git/app", node: "mac" });
		expect(routed[0].node).toBe("mac");
		expect(daemonLog).not.toHaveBeenCalled();
	});

	it("routes an unpinned repo exactly as before", () => {
		const { routed, route } = setup(["mac"]);
		expect(route({ type: "create", cwd: "/home/me/git/app" })).toBe(false);
		route({ type: "create", cwd: "/home/me/git/app", node: "mac" });
		expect(routed).toEqual([
			{
				node: "mac",
				data: { type: "create", cwd: "/home/me/git/app", node: "mac" },
			},
		]);
	});

	it("fails, never local, when the pinned node is not linked", () => {
		pins.set("/home/me/git/app", "mac");
		const { routed, received, route } = setup([]);
		expect(route({ type: "create", cwd: "/home/me/git/app" })).toBe(true);
		expect(routed).toEqual([]);
		expect(received[0]).toMatchObject({
			type: "error",
			message: "mac unavailable: no link to mac. This repo only runs on mac.",
		});
	});

	it("fails when the repo has no remote to find on the pinned node", () => {
		pins.set("/tmp/scratch", "mac");
		const { routed, received, route } = setup(["mac"]);
		expect(route({ type: "create", cwd: "/tmp/scratch" })).toBe(true);
		expect(routed).toEqual([]);
		expect(received[0].message).toContain("This repo only runs on mac.");
	});
});
