import type { IncomingMessage } from "node:http";
import { networkInterfaces } from "node:os";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { detectPlatform } from "../../../../../lib/detectPlatform";
import { isOnThisComputer } from "./isOnThisComputer";

vi.mock("node:os", async (original) => ({
	...(await original<object>()),
	networkInterfaces: vi.fn(),
}));
vi.mock("../../../../../lib/detectPlatform", () => ({
	detectPlatform: vi.fn(),
}));
vi.mock("../../../nodes/tailscaleStatus", () => ({
	tailscaleStatus: async () => ({ Self: { TailscaleIPs: ["100.64.0.9"] } }),
}));

const request = (
	remoteAddress: string | undefined,
	headers: Record<string, string> = {},
) => ({ headers, socket: { remoteAddress } }) as unknown as IncomingMessage;

const viaServe = (client: string) =>
	request("127.0.0.1", {
		"x-forwarded-host": "mac.tail.ts.net:3100",
		"x-forwarded-for": client,
	});

describe("isOnThisComputer", () => {
	beforeEach(() => {
		vi.mocked(detectPlatform).mockReturnValue("macos");
		vi.mocked(networkInterfaces).mockReturnValue({
			utun4: [{ address: "100.64.0.1" }],
			en0: [{ address: "192.168.1.5" }],
		} as never);
	});

	it.each([
		["loopback", request("127.0.0.1"), true],
		["IPv6 loopback", request("::1"), true],
		["its own LAN address", request("::ffff:192.168.1.5"), true],
		["its own Tailscale name", viaServe("100.64.0.1"), true],
		["a phone over Tailscale", viaServe("100.64.0.2"), false],
		["another computer on the LAN", request("192.168.1.6"), false],
		[
			"another computer that claims this one's address",
			request("192.168.1.6", { "x-forwarded-for": "127.0.0.1" }),
			false,
		],
		[
			"a client that puts this computer's address ahead of its own",
			viaServe("127.0.0.1, 100.64.0.2"),
			false,
		],
		[
			"a proxy that does not say who is asking",
			request("127.0.0.1", { "x-forwarded-host": "mac.example" }),
			false,
		],
		[
			"a linked node",
			request("127.0.0.1", { "x-assist-linked-from": "pc" }),
			false,
		],
		[
			"the iOS app",
			request("127.0.0.1", { origin: "capacitor://localhost" }),
			false,
		],
		["an unknown address", request(undefined), false],
	])("answers for %s", async (_from, req, expected) => {
		expect(await isOnThisComputer(req)).toBe(expected);
	});

	it("takes the Windows side's Tailscale address as this computer under WSL", async () => {
		vi.mocked(detectPlatform).mockReturnValue("wsl");
		expect(await isOnThisComputer(viaServe("100.64.0.9"))).toBe(true);
		expect(await isOnThisComputer(viaServe("100.64.0.2"))).toBe(false);
	});
});
