import { describe, expect, it, vi } from "vitest";
import { firefoxPolicies } from "./firefoxPolicies";
import { readDefaultsPolicies } from "./readDefaultsPolicies";
import { writeDefaultsPolicies } from "./writeDefaultsPolicies";

vi.mock("./readDefaultsPolicies", () => ({ readDefaultsPolicies: vi.fn() }));

const DOMAIN = "org.mozilla.firefoxdeveloperedition";
const URL = "file:///Users/me/.assist/extension/assist-extension.xpi";

function fakeDefaults(existing: Record<string, unknown> = {}) {
	vi.mocked(readDefaultsPolicies).mockReturnValue(existing);
	const writes: string[][] = [];
	const run = vi.fn((command: string, args: string[]) => {
		writes.push([command, ...args]);
		return { ok: true, output: "" };
	});
	return { run, writes };
}

describe("writeDefaultsPolicies", () => {
	it("enables policies and writes each one to the user's defaults domain", () => {
		const { run, writes } = fakeDefaults();
		expect(writeDefaultsPolicies(DOMAIN, URL, run)).toBe(true);
		expect(writes).toContainEqual([
			"defaults",
			"write",
			DOMAIN,
			"EnterprisePoliciesEnabled",
			"<true/>",
		]);
		expect(writes).toContainEqual([
			"defaults",
			"write",
			DOMAIN,
			"OverrideFirstRunPage",
			"<string></string>",
		]);
		expect(writes).toContainEqual([
			"defaults",
			"write",
			DOMAIN,
			"DontCheckDefaultBrowser",
			"<true/>",
		]);
		const settings = writes.find((write) => write[3] === "ExtensionSettings");
		expect(settings?.[4]).toContain(`<string>${URL}</string>`);
	});

	it("writes nothing when the domain already holds the policy, in any key order", () => {
		const current = firefoxPolicies({}, URL);
		const reordered = Object.fromEntries(
			Object.entries({ ...current, EnterprisePoliciesEnabled: true }).reverse(),
		);
		const { run, writes } = fakeDefaults(reordered);
		expect(writeDefaultsPolicies(DOMAIN, URL, run)).toBe(false);
		expect(writes).toEqual([]);
	});

	it("names the key and domain when defaults cannot write", () => {
		vi.mocked(readDefaultsPolicies).mockReturnValue({});
		const run = () => ({ ok: false, output: "Could not write domain" });
		expect(() => writeDefaultsPolicies(DOMAIN, URL, run)).toThrow(
			`could not write ExtensionSettings to defaults ${DOMAIN}: Could not write domain`,
		);
	});
});
