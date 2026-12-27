import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { browserStatus } from "./browserStatus";
import { requestBrowser } from "./requestBrowser";

vi.mock("./requestBrowser", () => ({ requestBrowser: vi.fn() }));

const user = { id: "ab12cd", name: "Firefox 146.0" };
const agent = { ...user, agentProfile: "assist-agent" };

describe("browserStatus", () => {
	let log: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		log = vi.spyOn(console, "log").mockImplementation(() => {});
	});
	afterEach(() => vi.restoreAllMocks());

	it.each([
		{ when: "the agent profile lacks it", allSites: false, says: true },
		{
			when: "the agent profile lacks it and the session has no window",
			allSites: false,
			noWindow: true,
			says: true,
		},
		{ when: "the agent profile has it", allSites: true, says: false },
		{ when: "an older extension leaves it out", says: false },
		{
			when: "the user's own browser lacks it",
			browser: user,
			allSites: false,
			says: false,
		},
	])(
		"reports missing all-sites permission: $says when $when",
		async ({ browser = agent, allSites, noWindow, says }) => {
			vi.mocked(requestBrowser).mockResolvedValue({
				ok: true,
				version: "1.2.3",
				browser,
				result: { tabUrl: "", contentScript: false, allSites, noWindow },
			});
			await browserStatus({ server: "http://localhost:3100" });
			const printed = log.mock.calls.flat().join("\n");
			expect(printed.includes("all sites: not allowed in Firefox")).toBe(says);
		},
	);
});
