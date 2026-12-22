import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { relayResponder } from "../sessions/web/browser/relayResponder";
import { signalBrowserPrompt } from "../sessions/signalBrowserPrompt";
import { requestBrowser } from "./requestBrowser";

vi.mock("../sessions/signalBrowserPrompt", () => ({
	signalBrowserPrompt: vi.fn(() => () => {}),
}));

type Relay = ReturnType<typeof relayResponder>;

async function serve(answer: (relay: Relay) => void) {
	const server = createServer((req, res) => answer(relayResponder(req, res)));
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	return { server, url: `http://127.0.0.1:${port}` };
}

const reply = { ok: true, result: { tabUrl: "", tree: "caf\u00e9" } };

describe("requestBrowser", () => {
	let close = () => {};
	afterEach(() => {
		close();
		vi.restoreAllMocks();
	});

	async function ask(answer: (relay: Relay) => void) {
		const { server, url } = await serve(answer);
		close = () => void server.close();
		return requestBrowser({ server: url }, { op: "read" });
	}

	it("prints that it is waiting before the reply arrives", async () => {
		const print = vi.spyOn(console, "error").mockImplementation(() => {});
		await expect(
			ask(async ({ onGrant, respond }) => {
				onGrant({ state: "waiting", wants: "act on amazon.com" });
				await vi.waitFor(() => expect(print).toHaveBeenCalled());
				respond(200, reply);
			}),
		).resolves.toEqual(reply);
		expect(print.mock.calls).toEqual([
			[
				"Waiting for the user to let assist act on amazon.com: the prompt is in Firefox",
			],
		]);
	});

	it("fails with an error sent after waiting", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		await expect(
			ask(({ onGrant, respond }) => {
				onGrant({ state: "waiting", wants: "take screenshots" });
				respond(504, { error: "no reply" });
			}),
		).rejects.toThrow("no reply");
	});

	it.each([
		{ outcome: "succeeds", status: 200 },
		{ outcome: "fails", status: 504 },
	])(
		"holds the browser prompt signal until the command $outcome",
		async ({ status }) => {
			vi.spyOn(console, "error").mockImplementation(() => {});
			const release = vi.fn();
			vi.mocked(signalBrowserPrompt).mockReturnValue(release);
			await ask(async ({ onGrant, respond }) => {
				onGrant({ state: "waiting", wants: "act on amazon.com" });
				await vi.waitFor(() =>
					expect(signalBrowserPrompt).toHaveBeenCalledWith("act on amazon.com"),
				);
				expect(release).not.toHaveBeenCalled();
				respond(status, reply);
			}).catch(() => undefined);
			expect(release).toHaveBeenCalledOnce();
		},
	);

	it("prints nothing when no permission is needed", async () => {
		const print = vi.spyOn(console, "error");
		await expect(ask(({ respond }) => respond(200, reply))).resolves.toEqual(
			reply,
		);
		expect(print).not.toHaveBeenCalled();
	});
});
