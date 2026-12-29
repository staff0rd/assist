import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { browserStatus } from "./browserStatus";
import { readLocalBuild } from "../extension/readLocalBuild";
import { requestBrowser } from "./requestBrowser";

vi.mock("../extension/readLocalBuild", () => ({ readLocalBuild: vi.fn() }));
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
		{
			when: "the agent profile lacks it",
			allSites: false,
			says: "not allowed in Firefox",
		},
		{
			when: "the agent profile lacks it and the session has no window",
			allSites: false,
			noWindow: true,
			says: "not allowed in Firefox",
		},
		{
			when: "the agent profile has it",
			allSites: true,
			says: "allowed in Firefox",
		},
		{ when: "the extension leaves it out", says: "unknown" },
	])(
		"reports the all-sites permission as $says when $when",
		async ({ allSites, noWindow, says }) => {
			vi.mocked(requestBrowser).mockResolvedValue({
				ok: true,
				version: "1.2.3",
				browser: agent,
				result: { tabUrl: "", contentScript: false, allSites, noWindow },
			});
			await browserStatus({ server: "http://localhost:3100" });
			expect(log.mock.calls.flat().join("\n")).toContain(`all sites: ${says}`);
		},
	);

	it.each([
		{ when: "missing", allSites: false, says: true },
		{ when: "given", allSites: true, says: false },
		{ when: "left out", says: false },
	])(
		"mentions the user's own browser's all-sites permission: $says when it is $when",
		async ({ allSites, says }) => {
			vi.mocked(requestBrowser).mockResolvedValue({
				ok: true,
				version: "1.2.3",
				browser: user,
				result: { tabUrl: "", contentScript: false, allSites },
			});
			await browserStatus({ server: "http://localhost:3100" });
			const printed = log.mock.calls.flat().join("\n");
			expect(printed.includes("all sites:")).toBe(says);
			expect(printed.includes("Permissions tab in about:addons")).toBe(says);
		},
	);

	it("prints what the web server says the extension update waits for", async () => {
		vi.mocked(readLocalBuild).mockResolvedValue({
			version: "1.2.4.1",
			xpiPath: "",
		});
		vi.mocked(requestBrowser).mockResolvedValue({
			ok: true,
			version: "1.2.3",
			browser: agent,
			result: { tabUrl: "", contentScript: false },
			extensionUpdate: "v1.2.4.1 waits for session 12",
		});
		await browserStatus({ server: "http://localhost:3100" });
		const updates = log.mock.calls
			.flat()
			.filter((line: unknown) => String(line).startsWith("extension update:"));
		expect(updates).toEqual([
			"extension update: v1.2.4.1 waits for session 12",
		]);
	});

	it.each([
		{ when: "newer", packed: "1.2.4.1", says: true },
		{ when: "the one in use", packed: "1.2.3", says: false },
		{ when: "missing", says: false },
		{
			when: "newer, but the browser is the user's own",
			packed: "1.2.4.1",
			browser: user,
			says: false,
		},
	])(
		"says an extension update is waiting: $says when the packed build is $when",
		async ({ packed, browser = agent, says }) => {
			vi.mocked(readLocalBuild).mockResolvedValue(
				packed ? { version: packed, xpiPath: "" } : undefined,
			);
			vi.mocked(requestBrowser).mockResolvedValue({
				ok: true,
				version: "1.2.3",
				browser,
				result: { tabUrl: "", contentScript: false },
			});
			await browserStatus({ server: "http://localhost:3100" });
			const printed = log.mock.calls.flat().join("\n");
			expect(printed).toContain("extension: connected (v1.2.3)");
			expect(printed.includes("extension update: v1.2.4.1 is packed")).toBe(
				says,
			);
		},
	);
});
