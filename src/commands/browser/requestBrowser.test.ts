import {
	createServer,
	type IncomingMessage,
	type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { OnGrant } from "../sessions/web/browser/createGrantListeners";
import { grantLine } from "../sessions/web/browser/grantLine";
import { relayResponder } from "../sessions/web/browser/relayResponder";
import { signalBrowserPrompt } from "../sessions/signalBrowserPrompt";
import { requestBrowser } from "./requestBrowser";

vi.mock("../sessions/signalBrowserPrompt", () => ({
	signalBrowserPrompt: vi.fn(() => () => {}),
}));

function relayOf(req: IncomingMessage, res: ServerResponse) {
	const { write } = relayResponder(req, res);
	return {
		respond: (status: number, body: unknown) => write({ status, body }),
		onGrant: (progress: Parameters<OnGrant>[0]) => {
			const line = grantLine(progress);
			if (line) write(line);
		},
	};
}

type Relay = ReturnType<typeof relayOf>;

vi.mock("../sessions/daemon/readDaemonPidFile", () => ({
	readDaemonPidFile: () => 88,
}));

vi.mock("../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: { agentProfile: "my-agent" } }),
}));

async function serve(answer: (relay: Relay) => void) {
	const server = createServer((req, res) => answer(relayOf(req, res)));
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	return { server, url: `http://127.0.0.1:${port}` };
}

const reply = { ok: true, result: { tabUrl: "", tree: "caf\u00e9" } };

describe("requestBrowser", () => {
	let close = () => {};
	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION", "");
		vi.stubEnv("ASSIST_SESSION_ID", "");
	});
	afterEach(() => {
		close();
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
	});

	async function ask(answer: (relay: Relay) => void) {
		const { server, url } = await serve(answer);
		close = () => void server.close();
		return requestBrowser({ server: url }, { op: "read" });
	}

	it.each([
		{ session: "", sent: { agentProfile: "my-agent" } },
		{ session: "12", sent: { agentProfile: "my-agent", session: "88-12" } },
		{
			session: "12",
			web: "",
			sent: { agentProfile: "my-agent", session: "terminal-12" },
		},
		{ session: "12", browser: "ab12cd", sent: "ab12cd" },
	])(
		"asks for $sent when --browser is $browser in session '$session'",
		async ({ session, web = "1", browser, sent }) => {
			vi.stubEnv("ASSIST_SESSION_ID", session);
			vi.stubEnv("ASSIST_SESSION", web);
			let body = "";
			const server = createServer(async (req, res) => {
				for await (const chunk of req) body += chunk;
				relayOf(req, res).respond(200, reply);
			});
			await new Promise<void>((resolve) =>
				server.listen(0, "127.0.0.1", resolve),
			);
			close = () => void server.close();
			const { port } = server.address() as AddressInfo;
			await requestBrowser(
				{ server: `http://127.0.0.1:${port}`, browser },
				{ op: "read" },
			);
			expect(JSON.parse(body)).toEqual({
				op: "read",
				browser: sent,
				...(session && web && { untilAnswered: true }),
			});
		},
	);

	it("says to restart a web server too old to know the agent profile", async () => {
		await expect(
			ask(({ respond }) => respond(400, { error: "Invalid browser request" })),
		).rejects.toThrow(/refused the request; restart it/);
	});

	it("prints a notice for the user without failing the command", async () => {
		const print = vi.spyOn(console, "error").mockImplementation(() => {});
		const answer = { ...reply, notice: "Allow iTerm2" };
		await expect(ask(({ respond }) => respond(200, answer))).resolves.toEqual(
			answer,
		);
		expect(print).toHaveBeenCalledWith("Allow iTerm2");
	});

	it("prints that it is waiting before the reply arrives", async () => {
		const print = vi.spyOn(console, "error").mockImplementation(() => {});
		await expect(
			ask(async ({ onGrant, respond }) => {
				onGrant({ state: "waiting", wants: "act on amazon.com", id: "r1" });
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
				onGrant({ state: "waiting", wants: "take screenshots", id: "r1" });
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
				onGrant({ state: "waiting", wants: "act on amazon.com", id: "r1" });
				await vi.waitFor(() =>
					expect(signalBrowserPrompt).toHaveBeenCalledWith(
						"act on amazon.com",
						expect.any(Function),
						expect.any(String),
					),
				);
				expect(release).not.toHaveBeenCalled();
				respond(status, reply);
			}).catch(() => undefined);
			expect(release).toHaveBeenCalledOnce();
		},
	);

	it("releases each prompt when it is answered, while the command still works", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const releases = [vi.fn(), vi.fn()];
		const signal = vi.mocked(signalBrowserPrompt).mockReset();
		for (const release of releases) signal.mockReturnValueOnce(release);
		await ask(async ({ onGrant, respond }) => {
			for (const [index, wants] of [
				"act on amazon.com",
				"run a script on amazon.com",
			].entries()) {
				onGrant({ state: "waiting", wants, id: "r1" });
				await vi.waitFor(() =>
					expect(signal).toHaveBeenLastCalledWith(
						wants,
						expect.any(Function),
						expect.any(String),
					),
				);
				expect(releases[index]).not.toHaveBeenCalled();
				onGrant({ state: "answered", wants, id: "r1" });
				await vi.waitFor(() => expect(releases[index]).toHaveBeenCalledOnce());
			}
			respond(200, reply);
		});
		for (const release of releases) expect(release).toHaveBeenCalledOnce();
	});

	it("keeps only the latest prompt when an older extension never says answered", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const releases = [vi.fn(), vi.fn()];
		const signal = vi.mocked(signalBrowserPrompt).mockReset();
		for (const release of releases) signal.mockReturnValueOnce(release);
		await ask(async ({ onGrant, respond }) => {
			onGrant({ state: "waiting", wants: "act on amazon.com", id: "r1" });
			onGrant({ state: "waiting", wants: "take screenshots", id: "r1" });
			await vi.waitFor(() => expect(signal).toHaveBeenCalledTimes(2));
			expect(releases[0]).toHaveBeenCalledOnce();
			expect(releases[1]).not.toHaveBeenCalled();
			respond(200, reply);
		});
		expect(releases[1]).toHaveBeenCalledOnce();
	});

	it("prints nothing when no permission is needed", async () => {
		const print = vi.spyOn(console, "error");
		await expect(ask(({ respond }) => respond(200, reply))).resolves.toEqual(
			reply,
		);
		expect(print).not.toHaveBeenCalled();
	});
});
