import { describe, expect, it } from "vitest";
import { pickLink } from "./pickLink";

const link = (id: string, name: string, agentProfile?: string) => ({
	browser: { id, name, agentProfile },
	activeAt: 0,
	openedAt: 0,
});
const user = link("ab12cd", "Firefox 146.0");
const agent = link("9f8e7d", "Firefox 147.0b5", "assist-agent");

describe("pickLink", () => {
	it("finds the agent profile by its exact name only", () => {
		const links = [user, agent];
		expect(pickLink(links, { agentProfile: "assist-agent" })).toBe(agent);
		expect(pickLink(links, { agentProfile: "assist" })).toBeUndefined();
		expect(pickLink([user], { agentProfile: "assist-agent" })).toBeUndefined();
	});

	it("picks the browser whose id or name matches the choice", () => {
		expect(pickLink([user, agent], "AB12CD")).toBe(user);
		expect(pickLink([user, agent], "147.0")).toBe(agent);
	});

	it("refuses a choice that matches more than one browser", () => {
		expect(() => pickLink([user, agent], "firefox")).toThrow(
			/more than one connected browser matches "firefox"/,
		);
	});
});
