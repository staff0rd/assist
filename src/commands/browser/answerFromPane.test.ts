import { EventEmitter } from "node:events";
import { createServer, type RequestListener } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerRelayRequest } from "../extension/browserLink/answerRelayRequest";
import { listenForSiteGrants } from "../extension/siteGrant/listenForSiteGrants";
import type { PreviewOutcome } from "../sessions/shared/PreviewOutcome";
import { requestPreviewDecision } from "../sessions/shared/requestPreviewDecision";
import { sendDeferCommand } from "../sessions/shared/sendDeferCommand";
import { answerBrowserPrompt } from "../sessions/web/browser/answerBrowserPrompt";
import { browserLink } from "../sessions/web/browser/browserLink";
import { browserRelay } from "../sessions/web/browser/browserRelay";
import { resumeBrowserRequest } from "../sessions/web/browser/resumeBrowserRequest";
import type * as Links from "../sessions/web/browser/createBrowserLink";
import { requestBrowser } from "./requestBrowser";
import { resumedRequest } from "./resumedRequest";

vi.mock("../sessions/web/browser/browserLink", async () => {
	const { createBrowserLink } = await vi.importActual<typeof Links>(
		"../sessions/web/browser/createBrowserLink",
	);
	return { browserLink: createBrowserLink() };
});
vi.mock("../sessions/shared/sendDeferCommand", () => ({
	sendDeferCommand: vi.fn(),
}));
vi.mock("../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: vi.fn(),
}));
vi.mock("../sessions/signalBrowserPrompt", () => ({
	signalBrowserPrompt: () => () => {},
}));
vi.mock("../sessions/daemon/readDaemonPidFile", () => ({
	readDaemonPidFile: () => 88,
}));
vi.mock("../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: { agentProfile: "agent" } }),
}));

const routes: Record<string, RequestListener> = {
	"/api/browser": browserRelay,
	"/api/browser/resume": resumeBrowserRequest,
	"/api/browser/answer": answerBrowserPrompt,
};

/** Firefox with the extension's real background code, linked to the web server. */
function openFirefox() {
	const stored: Record<string, unknown> = { siteGrants: {} };
	const removeWindow = vi.fn(async () => undefined);
	const clicks = vi.fn();
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://x/${path}`,
			onMessage: { addListener: vi.fn() },
		},
		tabs: {
			query: async () => [
				{ id: 7, windowId: 1, active: true, url: "https://unsplash.com/s" },
			],
			sendMessage: async (_tab: number, message: { op?: string }) => {
				if (message.op === "click") clicks();
				return { running: true, result: {} };
			},
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create: vi.fn(async () => ({ id: 99 })),
			remove: removeWindow,
			onRemoved: { addListener: vi.fn() },
		},
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: ["<all_urls>"] }),
		},
		storage: {
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: object) => void Object.assign(stored, items),
			},
		},
		scripting: { executeScript: async () => [] },
	};
	vi.stubGlobal("browser", browser);
	listenForSiteGrants(browser as never);
	const server = new EventEmitter();
	const extension = {
		readyState: WebSocket.OPEN,
		send: (data: string) => server.emit("message", data),
	} as unknown as WebSocket;
	browserLink.attach(
		Object.assign(server, {
			send: (data: string) =>
				void answerRelayRequest(extension, data, async () => undefined),
		}) as never,
	);
	server.emit(
		"message",
		JSON.stringify({
			type: "hello",
			version: "1.0.0",
			browser: { id: "a", name: "Firefox" },
		}),
	);
	return { stored, removeWindow, clicks, quit: () => server.emit("close") };
}

describe("answering unsplash.com from the preview pane", () => {
	let url = "";
	let stopServer = () => {};
	let firefox: ReturnType<typeof openFirefox>;
	let answerPane: (outcome: PreviewOutcome) => void;

	beforeEach(async () => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "7");
		vi.stubEnv("ASSIST_DEFERRED_RUN", "");
		resumedRequest.reset();
		for (const method of ["log", "error"] as const)
			vi.spyOn(console, method).mockImplementation(() => {});
		vi.spyOn(process, "exit").mockImplementation((code) => {
			throw new Error(`exit ${code}`);
		});
		vi.mocked(sendDeferCommand).mockReset();
		vi.mocked(requestPreviewDecision)
			.mockReset()
			.mockImplementation(
				() => new Promise((resolve) => (answerPane = resolve)),
			);
		const server = createServer((req, res) =>
			routes[req.url ?? ""]?.(req, res),
		);
		await new Promise<void>((resolve) =>
			server.listen(0, "127.0.0.1", resolve),
		);
		url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
		stopServer = () => {
			server.closeAllConnections();
			server.close();
		};
		firefox = openFirefox();
	});
	afterEach(() => {
		firefox.quit();
		stopServer();
		vi.unstubAllGlobals();
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	const click = () =>
		requestBrowser(
			{ server: url, browser: "a" },
			{ op: "click", ref: "ref_1", doing: "Opening a photo" },
		);

	/** Runs the command as the agent does, then again as the daemon does. */
	async function clickInSession() {
		let daemonRun: ReturnType<typeof click> | undefined;
		vi.mocked(sendDeferCommand).mockImplementation(async ({ env }) => {
			vi.stubEnv("ASSIST_DEFERRED_RUN", "1");
			for (const [key, value] of Object.entries(env ?? {}))
				vi.stubEnv(key, value);
			resumedRequest.reset();
			daemonRun = click();
			daemonRun.catch(() => undefined);
			return { accepted: true };
		});
		await expect(click()).rejects.toThrow();
		expect(process.exit).toHaveBeenCalledExactlyOnceWith(75);
		await vi.waitFor(() => expect(requestPreviewDecision).toHaveBeenCalled());
		return { result: daemonRun as ReturnType<typeof click> };
	}

	it("ends the agent's command at once and clicks once, after Allow", async () => {
		const { result } = await clickInSession();
		expect(vi.mocked(console.log).mock.calls.flat().join("\n")).toContain(
			"End your turn now",
		);
		expect(vi.mocked(requestPreviewDecision).mock.calls[0][0]).toMatchObject({
			sessionId: "7",
			title: "Let assist act on unsplash.com?",
		});
		expect(firefox.clicks).not.toHaveBeenCalled();
		answerPane({ decision: "approve", answers: { browserAnswer: "allow" } });
		await expect(result).resolves.toMatchObject({ ok: true });
		expect(firefox.clicks).toHaveBeenCalledOnce();
		expect(firefox.removeWindow).toHaveBeenCalledWith(99);
		expect(firefox.stored.siteGrants).toHaveProperty(["unsplash.com"]);
	});

	it.each([
		["denied", { decision: "reject", answers: { browserAnswer: "deny" } }],
		["closed", { decision: "reject", dismissed: true }],
		[
			"session restarted",
			{ decision: "reject", dismissed: true, reason: "session restarted" },
		],
	] as [string, PreviewOutcome][])(
		"clicks nothing when the pane is %s",
		async (how, outcome) => {
			const { result } = await clickInSession();
			answerPane(outcome);
			await expect(result).resolves.toMatchObject({
				ok: false,
				error:
					how === "denied"
						? "assist was not allowed to act on unsplash.com"
						: expect.stringContaining(
								how === "closed"
									? "without answering it"
									: "before the user answered it: session restarted",
							),
			});
			expect(firefox.clicks).not.toHaveBeenCalled();
			expect(firefox.removeWindow).toHaveBeenCalledWith(99);
		},
	);

	it("tells the agent when Firefox closes before an answer", async () => {
		const { result } = await clickInSession();
		firefox.quit();
		await expect(result).rejects.toThrow("Firefox closed or lost");
		expect(
			vi.mocked(requestPreviewDecision).mock.calls[0][1]?.signal,
		).toHaveProperty("aborted", true);
	});

	it("tells the agent when the web server stops before an answer", async () => {
		const { result } = await clickInSession();
		stopServer();
		await expect(result).rejects.toThrow(
			"the assist web server stopped before the user answered the request to let assist act on unsplash.com",
		);
	});

	it("keys a later prompt to the command the daemon tracks, so closing it is matched to that command", async () => {
		const { result } = await clickInSession();
		const tracked = vi.mocked(sendDeferCommand).mock.calls[0][0].previewKey;
		answerPane({ decision: "approve", answers: { browserAnswer: "allow" } });
		await result;
		firefox.stored.siteGrants = {};
		vi.mocked(sendDeferCommand).mockResolvedValue(undefined);

		const later = click();
		await vi.waitFor(() =>
			expect(requestPreviewDecision).toHaveBeenCalledTimes(2),
		);
		answerPane({ decision: "reject", dismissed: true });
		await later;

		const keys = vi
			.mocked(requestPreviewDecision)
			.mock.calls.map(([, options]) => options?.previewKey);
		expect(tracked).toBeDefined();
		expect(keys).toEqual([tracked, tracked]);
	});

	it("waits in place when the daemon does not take the command", async () => {
		vi.mocked(sendDeferCommand).mockResolvedValue(undefined);
		const result = click();
		await vi.waitFor(() => expect(requestPreviewDecision).toHaveBeenCalled());
		answerPane({ decision: "approve", answers: { browserAnswer: "allow" } });
		await expect(result).resolves.toMatchObject({ ok: true });
		expect(firefox.clicks).toHaveBeenCalledOnce();
	});
});
