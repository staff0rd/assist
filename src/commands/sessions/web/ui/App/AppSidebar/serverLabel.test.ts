import { describe, expect, it } from "vitest";
import { serverLabel } from "./serverLabel";

describe("serverLabel", () => {
	it("shows the host and Tailscale port, or the bare port without a link", () => {
		expect(
			serverLabel({ port: 4174, tailscaleUrl: "http://pc.t.ts.net:4173" }),
		).toBe("pc:4173");
		expect(serverLabel({ port: 4174 })).toBe(":4174");
	});

	it.each([
		["https://pc.t.ts.net:443", "pc:443"],
		["http://pc.t.ts.net:80", "pc:80"],
	])("keeps the default port of %s", (tailscaleUrl, label) => {
		expect(serverLabel({ port: 4174, tailscaleUrl })).toBe(label);
	});
});
