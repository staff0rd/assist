import { describe, expect, it, vi } from "vitest";
import { parseBrowserChoice } from "./parseBrowserChoice";

vi.mock("../../../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: { agentProfile: "configured" } }),
}));

describe("parseBrowserChoice", () => {
	it("takes the browser or agent profile the CLI names", () => {
		expect(parseBrowserChoice({ browser: "ab12cd" })).toBe("ab12cd");
		const browser = { agentProfile: "mine" };
		expect(parseBrowserChoice({ browser })).toEqual(browser);
	});

	it("uses the configured agent profile for a CLI that names none", () => {
		expect(parseBrowserChoice({})).toEqual({ agentProfile: "configured" });
	});

	it("takes the session whose window the command is limited to", () => {
		const browser = { agentProfile: "mine", session: "88-12" };
		expect(parseBrowserChoice({ browser })).toEqual(browser);
	});

	it.each([
		null,
		7,
		{},
		{ agentProfile: "a b" },
		{ agentProfile: "mine", session: 12 },
		{ agentProfile: "mine", session: "" },
	])("rejects %j", (browser) => {
		expect(parseBrowserChoice({ browser })).toBeUndefined();
	});
});
