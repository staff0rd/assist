import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	type RelayLine,
	RELAY_STREAM_TYPE,
} from "../extension/browserLink/types";
import { askInPane } from "./askInPane";
import { postBrowserRequest } from "./postBrowserRequest";

vi.mock("./askInPane", () => ({ askInPane: vi.fn(() => () => {}) }));
vi.mock("../sessions/signalBrowserPrompt", () => ({
	signalBrowserPrompt: () => () => {},
}));

const browser = { id: "a", name: "Firefox", agentProfile: "agent" };
const ask = { domain: "x.com", remote: true, browser };

function answerWith(lines: RelayLine[]) {
	const body = lines.map((line) => `${JSON.stringify(line)}\n`).join("");
	vi.stubGlobal(
		"fetch",
		async () =>
			new Response(body, { headers: { "Content-Type": RELAY_STREAM_TYPE } }),
	);
}

describe("postBrowserRequest", () => {
	beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("shows the script that Firefox was sent, only in the script request of a command that also asks for the site", async () => {
		const closeSite = vi.fn();
		vi.mocked(askInPane).mockReturnValueOnce(closeSite);
		answerWith([
			{ waitingTo: "act on x.com", id: "r1", ask },
			{ answered: "act on x.com" },
			{
				waitingTo: "run a script on x.com",
				id: "r1",
				ask: { ...ask, script: "return 1" },
			},
			{ status: 200, body: {} },
		]);
		await postBrowserRequest("http://s", {
			op: "run",
			code: "return 'edited since it was sent'",
			doing: "Counting",
			browser: "a",
		});
		const prompts = vi.mocked(askInPane).mock.calls.map(([, prompt]) => prompt);
		expect(prompts).toEqual([
			expect.objectContaining({ wants: "act on x.com", script: undefined }),
			expect.objectContaining({
				wants: "run a script on x.com",
				script: "return 1",
				doing: "Counting",
			}),
		]);
		expect(closeSite).toHaveBeenCalledOnce();
	});
});
