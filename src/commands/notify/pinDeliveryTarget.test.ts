import { describe, expect, it } from "vitest";
import { pinDeliveryTarget } from "./pinDeliveryTarget";

describe("pinDeliveryTarget", () => {
	it.each([
		["active-viewer", "the node controlling this session"],
		["last-used-dashboard", "the node whose dashboard the user used last"],
		["local", "the node this session runs on"],
	] as const)("names the node and its role for %s", (rule, role) => {
		expect(pinDeliveryTarget({ node: "mac", rule })).toBe(
			`the user's desktop notifications on mac, ${role}`,
		);
	});

	it("names the node the iOS app is connected to", () => {
		expect(
			pinDeliveryTarget({ node: "mac", rule: "active-viewer", app: true }),
		).toContain("the iOS app viewing this session through mac");
	});
});
