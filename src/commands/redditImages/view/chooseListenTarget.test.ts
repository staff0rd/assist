import { expect, it, vi } from "vitest";
import type { TailscaleStatus } from "../../sessions/nodes/tailscaleStatus";
import type { detectPlatform } from "../../../lib/detectPlatform";
import { chooseListenTarget } from "./chooseListenTarget";

const RUNNING: TailscaleStatus = {
	BackendState: "Running",
	Self: {
		DNSName: "desk.tail1.ts.net.",
		TailscaleIPs: ["fd7a::1", "100.1.2.3"],
	},
};

const LOCAL = { address: "127.0.0.1", linkHost: "localhost" };

function choose(
	status: TailscaleStatus | Error,
	bindError?: string,
	platform: ReturnType<typeof detectPlatform> = "macos",
): ReturnType<typeof chooseListenTarget> {
	return chooseListenTarget({
		status: async () => {
			if (status instanceof Error) throw status;
			return status;
		},
		findBindError: vi.fn(async () => bindError),
		platform: () => platform,
	});
}

it("listens on the Tailscale address and links to the hostname", async () => {
	expect(await choose(RUNNING)).toEqual({
		address: "100.1.2.3",
		linkHost: "desk.tail1.ts.net",
		alsoLocalhost: false,
	});
});

it("also listens on localhost in WSL", async () => {
	expect(await choose(RUNNING, undefined, "wsl")).toMatchObject({
		address: "100.1.2.3",
		alsoLocalhost: true,
	});
});

it("links to the address when the tailnet has MagicDNS off", async () => {
	const status = { ...RUNNING, CurrentTailnet: { MagicDNSEnabled: false } };
	expect(await choose(status)).toEqual({
		address: "100.1.2.3",
		linkHost: "100.1.2.3",
		alsoLocalhost: false,
	});
});

it.each([
	["is not installed", Object.assign(new Error("x"), { code: "ENOENT" })],
	["Tailscale is Stopped", { BackendState: "Stopped" }],
	["could not get Tailscale's status: timed out", new Error("timed out")],
	["no IPv4 address", { BackendState: "Running" }],
])("stays on localhost because %s", async (reason, status) => {
	expect(await choose(status)).toEqual({
		...LOCAL,
		localOnlyReason: expect.stringContaining(reason),
	});
});

it("stays on localhost when the Tailscale address cannot be bound", async () => {
	expect(await choose(RUNNING, "EADDRNOTAVAIL")).toEqual({
		...LOCAL,
		localOnlyReason: expect.stringMatching(/100\.1\.2\.3.*EADDRNOTAVAIL.*WSL/),
	});
});
