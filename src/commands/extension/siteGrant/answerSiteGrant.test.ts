import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerRelayRequest } from "../browserLink/answerRelayRequest";
import type { PromptAnswer } from "../browserLink/types";
import { listenForSiteGrants } from "./listenForSiteGrants";

type Message = Record<string, unknown> & { type: string; id: string };

function setup(origins = ["<all_urls>"], op = "read") {
	const stored: Record<string, unknown> = { siteGrants: {} };
	const held = [...origins];
	const page = { url: "https://www.unsplash.com/s" };
	const listeners: ((message: unknown) => unknown)[] = [];
	const replies: Message[] = [];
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
		},
		windows: {
			getLastFocused: async () => ({ id: 1 }),
			create,
			remove,
			onRemoved: { addListener: vi.fn() },
		},
		permissions: {
			contains: async () => false,
			getAll: async () => ({ origins: held }),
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
		stored,
		create,
		remove,
		sendMessage,
		replies,
		responseTo,
		request: async (id: string) => {
			receive({ type: "request", id, op });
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
		await request("r1");
		expect(replies.find((r) => r.state === "waiting")).toMatchObject({
			ask: { remote: false },
		});
		expect(await answer("r1", "allow")).toMatchObject({
			ok: false,
			error: "this has to be allowed in Firefox",
		});
		expect(stored.siteGrants).toEqual({});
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

	it("will not allow once the permission was taken away", async () => {
		const { request, answer, held } = setup();
		await request("r1");
		held.length = 0;
		expect(await answer("r1", "allow")).toMatchObject({ ok: false });
		await answer("r1", "deny");
	});
});
