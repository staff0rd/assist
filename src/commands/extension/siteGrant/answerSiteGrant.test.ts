import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerRelayRequest } from "../browserLink/answerRelayRequest";
import { openPrompts } from "../browserLink/openPrompts";
import type { PromptAnswer } from "../browserLink/types";
import { listenForSiteGrants } from "./listenForSiteGrants";

type Message = Record<string, unknown> & { type: string; id: string };

function setup(origins = ["<all_urls>"], op = "read") {
	const stored: Record<string, unknown> = {
		siteGrants: op === "screenshot" ? { "unsplash.com": 1 } : {},
		siteGrantsImported: true,
	};
	const held = [...origins];
	const page = { url: "https://www.unsplash.com/s" };
	const listeners: ((message: unknown) => unknown)[] = [];
	const replies: Message[] = [];
	const tabClosed: ((id: number) => void)[] = [];
	const windowClosed: ((id: number) => void)[] = [];
	const revoked: ((change: { origins: string[] }) => void)[] = [];
	const captureTab = vi.fn().mockResolvedValue("data:image/png;base64,iVBO");
	const create = vi.fn().mockResolvedValue({ id: 99 });
	const remove = vi.fn().mockResolvedValue(undefined);
	const sendMessage = vi.fn().mockResolvedValue({
		running: true,
		result: { lines: ["t"], truncated: false, frames: [] },
	});
	const browser = {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://x/${path}`,
			onMessage: {
				addListener: (l: (message: unknown) => unknown) => listeners.push(l),
			},
		},
		tabs: {
			query: async () => [
				{
					id: 7,
					windowId: 1,
					active: true,
					url: page.url,
					title: "Mountains",
				},
			],
			sendMessage,
			captureTab,
			onRemoved: {
				addListener: (l: (id: number) => void) => tabClosed.push(l),
			},
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create,
			remove,
			onRemoved: {
				addListener: (l: (id: number) => void) => windowClosed.push(l),
			},
		},
		permissions: {
			contains: async ({ origins }: { origins?: string[] }) =>
				origins?.every((origin) => held.includes(origin)) ?? false,
			getAll: async () => ({ origins: held }),
			onRemoved: {
				addListener: (l: (change: { origins: string[] }) => void) =>
					revoked.push(l),
			},
		},
		storage: {
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: object) => Object.assign(stored, items),
			},
		},
		scripting: { executeScript: vi.fn().mockResolvedValue([]) },
	};
	vi.stubGlobal("browser", browser);
	listenForSiteGrants(browser as never);
	const socket = {
		readyState: WebSocket.OPEN,
		send: (data: string) => replies.push(JSON.parse(data)),
	} as unknown as WebSocket;
	const receive = (message: object) =>
		void answerRelayRequest(socket, JSON.stringify(message), vi.fn());
	const responseTo = (id: string) =>
		vi.waitFor(() => {
			const reply = replies.find((r) => r.type === "response" && r.id === id);
			if (!reply) throw new Error(`no reply to ${id}`);
			return reply;
		});
	return {
		page,
		held,
		captureTab,
		revokeAll: () => {
			held.length = 0;
			for (const l of revoked) l({ origins: ["<all_urls>"] });
		},
		stored,
		create,
		remove,
		sendMessage,
		replies,
		responseTo,
		socket,
		closeTab: () => {
			for (const l of tabClosed) l(7);
		},
		closeWindow: () => {
			for (const l of windowClosed) l(99);
		},
		request: async (id: string, untilAnswered?: boolean) => {
			receive({ type: "request", id, op, untilAnswered });
			await vi.waitFor(() =>
				expect(replies).toContainEqual(
					expect.objectContaining({ id, state: "waiting" }),
				),
			);
			await vi.waitFor(() => expect(create).toHaveBeenCalled());
		},
		answer: (prompt: string, answer: PromptAnswer) => {
			receive({ type: "answer-prompt", id: `${prompt}-a`, prompt, answer });
			return responseTo(`${prompt}-a`);
		},
		inFirefox: (allowed: boolean) => {
			const id = new URL(create.mock.calls[0][0].url).searchParams.get("id");
			for (const l of listeners) l({ type: "assist-site-grant", id, allowed });
		},
	};
}

const REFUSED = "assist was not allowed to act on unsplash.com";

describe("answering a site request from outside Firefox", () => {
	beforeEach(() => vi.spyOn(console, "log").mockImplementation(() => {}));
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("says what is asked and that it can be allowed remotely", async () => {
		const { request, replies, answer } = setup();
		await request("r1");
		expect(replies[0]).toMatchObject({
			wants: "act on unsplash.com",
			ask: { domain: "unsplash.com", tab: "Mountains", remote: true },
		});
		await answer("r1", "deny");
	});

	it("allows, remembers the site, closes the window and acts once", async () => {
		const { request, answer, responseTo, stored, remove, sendMessage } =
			setup();
		await request("r1");
		expect(await answer("r1", "allow")).toMatchObject({ ok: true });
		expect(await responseTo("r1")).toMatchObject({ ok: true });
		expect(stored.siteGrants).toEqual({ "unsplash.com": expect.any(Number) });
		expect(remove).toHaveBeenCalledWith(99);
		const probes = sendMessage.mock.calls.filter(
			([, message]) => message.type === "assist-browser-probe",
		);
		expect(probes).toHaveLength(1);
	});

	it("denies with the same message as Firefox and closes the window", async () => {
		const { request, answer, responseTo, stored, remove } = setup();
		await request("r1");
		await answer("r1", "deny");
		expect(await responseTo("r1")).toMatchObject({ ok: false, error: REFUSED });
		expect(stored.siteGrants).toEqual({});
		expect(remove).toHaveBeenCalledWith(99);
	});

	it("refuses a script's answers and keeps waiting", async () => {
		const { request, answer, remove, stored } = setup();
		await request("r1");
		expect(await answer("r1", "run")).toMatchObject({ ok: false });
		expect(remove).not.toHaveBeenCalled();
		expect(stored.siteGrants).toEqual({});
		await answer("r1", "deny");
	});

	it("takes no answer once Firefox has denied", async () => {
		const { request, answer, responseTo, inFirefox, stored } = setup();
		await request("r1");
		inFirefox(false);
		expect(await answer("r1", "allow")).toMatchObject({ ok: false });
		expect(await responseTo("r1")).toMatchObject({ error: REFUSED });
		expect(stored.siteGrants).toEqual({});
	});

	it("ignores Firefox once the pane has allowed", async () => {
		const { request, answer, responseTo, inFirefox } = setup();
		await request("r1");
		const answered = answer("r1", "allow");
		await answered;
		inFirefox(false);
		expect(await responseTo("r1")).toMatchObject({ ok: true });
	});

	it("closes without an answer, saying so", async () => {
		const { request, answer, responseTo, remove } = setup();
		await request("r1");
		await answer("r1", "close");
		expect(await responseTo("r1")).toMatchObject({
			ok: false,
			error: expect.stringContaining("without answering it"),
		});
		await vi.waitFor(() => expect(remove).toHaveBeenCalledWith(99));
	});

	it("keeps the window for another request still waiting on it", async () => {
		const { request, answer, responseTo, create, remove } = setup();
		await request("r1");
		await request("r2");
		expect(create).toHaveBeenCalledOnce();
		await answer("r1", "close");
		await responseTo("r1");
		expect(remove).not.toHaveBeenCalled();
		await answer("r2", "allow");
		expect(await responseTo("r2")).toMatchObject({ ok: true });
		expect(remove).toHaveBeenCalledWith(99);
	});

	it.each([
		["the profile lacks all sites", [], "read"],
		[
			"screenshots need the permission itself",
			["https://*.unsplash.com/*"],
			"screenshot",
		],
	])("will not allow when %s", async (_why, origins, op) => {
		const { request, replies, answer, stored } = setup(origins, op);
		const before = { ...stored };
		await request("r1");
		expect(replies.find((r) => r.state === "waiting")).toMatchObject({
			ask: { remote: false },
		});
		expect(await answer("r1", "allow")).toMatchObject({
			ok: false,
			error: "this has to be allowed in Firefox",
		});
		expect(stored).toEqual(before);
		await answer("r1", "deny");
	});

	it("asks for each new site with all sites allowed, and only in Firefox once that is revoked", async () => {
		const { request, replies, answer, responseTo, held, page, sendMessage } =
			setup();
		const ask = (id: string) =>
			replies.find((r) => r.id === id && r.state === "waiting")?.ask;
		await request("r1");
		await answer("r1", "allow");
		await responseTo("r1");

		page.url = "https://example.org/";
		sendMessage.mockClear();
		await request("r2");
		expect(ask("r2")).toMatchObject({ domain: "example.org", remote: true });
		expect(sendMessage).not.toHaveBeenCalled();
		await answer("r2", "deny");
		await responseTo("r2");

		held.length = 0;
		page.url = "https://www.unsplash.com/s";
		await request("r3");
		expect(ask("r3")).toMatchObject({ domain: "unsplash.com", remote: false });
		expect(await answer("r3", "allow")).toMatchObject({ ok: false });
		await answer("r3", "deny");
	});

	describe("for a screenshot, with every site held in Firefox", () => {
		const shoot = () => setup(["<all_urls>"], "screenshot");

		it("asks although the site is allowed, and captures nothing when denied", async () => {
			const { request, replies, answer, responseTo, captureTab, stored } =
				shoot();
			await request("r1");
			expect(replies[0]).toMatchObject({
				wants: "take screenshots",
				ask: { domain: "unsplash.com", remote: true },
			});
			await answer("r1", "deny");
			expect(await responseTo("r1")).toMatchObject({
				ok: false,
				error: "assist was not allowed to take screenshots",
			});
			expect(captureTab).not.toHaveBeenCalled();
			expect(stored).not.toHaveProperty("screenshotsAllowedAt");
		});

		it("remembers screenshots apart from sites, until all sites is taken away", async () => {
			const firefox = shoot();
			await firefox.request("r1");
			await firefox.answer("r1", "allow");
			expect(await firefox.responseTo("r1")).toMatchObject({ ok: true });
			expect(firefox.stored).toEqual({
				siteGrants: { "unsplash.com": 1 },
				siteGrantsImported: true,
				screenshotsAllowedAt: expect.any(Number),
			});

			firefox.page.url = "https://example.org/";
			await firefox.request("r2");
			expect(
				firefox.replies.find((r) => r.id === "r2" && r.state === "waiting"),
			).toMatchObject({ wants: "act on example.org" });
			await firefox.answer("r2", "deny");
			await firefox.responseTo("r2");
			expect(firefox.captureTab).toHaveBeenCalledOnce();

			firefox.revokeAll();
			await vi.waitFor(() =>
				expect(firefox.stored.screenshotsAllowedAt).toBeNull(),
			);
			expect(firefox.stored.siteGrants).toEqual({ "unsplash.com": 1 });
		});
	});

	it("will not allow once the permission was taken away", async () => {
		const { request, answer, held } = setup();
		await request("r1");
		held.length = 0;
		expect(await answer("r1", "allow")).toMatchObject({ ok: false });
		await answer("r1", "deny");
	});

	it("does nothing when the tab went to another site while the user was asked", async () => {
		const { request, answer, responseTo, page, sendMessage } = setup();
		await request("r1");
		page.url = "https://bank.example/";
		sendMessage.mockClear();
		await answer("r1", "allow");
		expect(await responseTo("r1")).toMatchObject({
			ok: false,
			error: expect.stringContaining("no longer on unsplash.com"),
		});
		expect(sendMessage).not.toHaveBeenCalled();
	});

	it("closes, saying why, when the tab closes", async () => {
		const { request, responseTo, closeTab, remove } = setup();
		await request("r1", true);
		closeTab();
		expect(await responseTo("r1")).toMatchObject({
			ok: false,
			error: expect.stringContaining("the tab closed before the user answered"),
		});
		await vi.waitFor(() => expect(remove).toHaveBeenCalledWith(99));
	});

	it("closes a session's window when its link to assist drops, and does nothing more", async () => {
		const { request, socket, remove, sendMessage, replies } = setup();
		await request("r1", true);
		sendMessage.mockClear();
		openPrompts.closeOn(socket);
		await vi.waitFor(() => expect(remove).toHaveBeenCalledWith(99));
		expect(replies.at(-1)).toMatchObject({ id: "r1", ok: false });
		expect(sendMessage).not.toHaveBeenCalled();
	});

	it("takes a closed window as a denial, but not while Firefox may be quitting", async () => {
		vi.useFakeTimers();
		try {
			const { request, closeWindow, replies } = setup();
			await request("r1", true);
			const reply = () => replies.find((r) => r.type === "response");
			closeWindow();
			await vi.advanceTimersByTimeAsync(250);
			expect(reply()).toBeUndefined();
			await vi.advanceTimersByTimeAsync(500);
			expect(reply()).toMatchObject({ ok: false, error: REFUSED });
		} finally {
			vi.useRealTimers();
		}
	});

	it.each([
		["a session waits for hours", true, false],
		["a command outside one waits 2 minutes", undefined, true],
	])("%s", async (_who, untilAnswered, gaveUp) => {
		vi.useFakeTimers();
		try {
			const { request, answer, replies } = setup();
			await request("r1", untilAnswered);
			await vi.advanceTimersByTimeAsync(gaveUp ? 120_000 : 5 * 60 * 60_000);
			const reply = replies.find((r) => r.type === "response");
			expect(reply !== undefined).toBe(gaveUp);
			if (gaveUp) expect(reply?.error).toMatch(/^nobody answered the request/);
			else expect(await answer("r1", "allow")).toMatchObject({ ok: true });
		} finally {
			vi.useRealTimers();
		}
	});
});
