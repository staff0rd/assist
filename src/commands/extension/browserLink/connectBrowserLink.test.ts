import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectBrowserLink } from "./connectBrowserLink";

const CLAIM_URL = "http://localhost:3100/browser/agent?code=c0de";

class FakeWebSocket extends EventTarget {
	static OPEN = 1;
	static opened: FakeWebSocket[] = [];
	readyState = 0;
	sent: Record<string, unknown>[] = [];
	constructor() {
		super();
		FakeWebSocket.opened.push(this);
	}
	send(data: string): void {
		this.sent.push(JSON.parse(data));
	}
	open(): void {
		this.readyState = 1;
		this.dispatchEvent(new Event("open"));
	}
	answer(message: object): void {
		this.dispatchEvent(
			new MessageEvent("message", { data: JSON.stringify(message) }),
		);
	}
}

const { opened } = FakeWebSocket;

describe("connectBrowserLink", () => {
	const stored: Record<string, unknown> = {};
	let navigated: (tabId: number, change: { url?: string }) => void;
	let closeWindow: () => void;
	let tabs: { id?: number; windowId?: number; url: string }[];
	let allSites: boolean;
	const createWindow = vi.fn();
	const updateTab = vi.fn();
	const updateWindow = vi.fn();

	/** Starts the extension's background as a browser start does, keeping only its storage. */
	async function startExtension(): Promise<FakeWebSocket> {
		opened.length = 0;
		connectBrowserLink();
		await vi.waitFor(() => expect(opened).toHaveLength(1));
		return opened[0];
	}

	beforeEach(() => {
		for (const key of Object.keys(stored)) delete stored[key];
		tabs = [];
		allSites = true;
		vi.clearAllMocks();
		vi.stubGlobal("WebSocket", FakeWebSocket);
		vi.stubGlobal("fetch", async () => Response.json({ nodeName: "n" }));
		vi.stubGlobal("browser", {
			runtime: {
				getManifest: () => ({ version: "1.2.3" }),
				getURL: (path: string) => `moz-extension://x/${path}`,
			},
			permissions: { contains: async () => allSites },
			tabs: {
				query: async () => tabs,
				update: updateTab,
				onUpdated: {
					addListener: (listener: typeof navigated) => {
						navigated = listener;
					},
				},
			},
			windows: {
				create: createWindow,
				update: updateWindow,
				onRemoved: {
					addListener: (listener: () => void) => {
						closeWindow = listener;
					},
				},
			},
			storage: {
				local: {
					get: async (key: string) => ({ [key]: stored[key] }),
					set: async (items: object) => void Object.assign(stored, items),
				},
				onChanged: { addListener: () => undefined },
			},
		});
	});
	afterEach(() => vi.unstubAllGlobals());

	it("tells the web server when a window closes", async () => {
		const ws = await startExtension();
		ws.open();
		closeWindow();
		expect(ws.sent.at(-1)).toEqual({ type: "window-closed" });
	});

	it("claims with the code of a page that was open before it was installed", async () => {
		tabs = [{ url: "https://example.com/" }, { url: CLAIM_URL }];
		const ws = await startExtension();
		ws.open();
		expect(ws.sent).toEqual([
			expect.objectContaining({ type: "hello", claim: "c0de" }),
		]);
	});

	it("claims on an open link when the page opens later, and remembers it after a restart", async () => {
		const ws = await startExtension();
		ws.open();
		expect(ws.sent[0]).not.toHaveProperty("claim");
		navigated(1, { url: CLAIM_URL });
		expect(ws.sent[1]).toMatchObject({ type: "hello", claim: "c0de" });
		ws.answer({ type: "agent", profile: "assist-agent" });

		const restarted = await startExtension();
		restarted.open();
		expect(restarted.sent[0]).toMatchObject({
			browser: { agentProfile: "assist-agent" },
		});
		expect(restarted.sent[0]).not.toHaveProperty("claim");
	});

	it("opens assist options at Allow all sites, in a window of its own, when it becomes the agent's", async () => {
		allSites = false;
		tabs = [{ id: 1, windowId: 1, url: CLAIM_URL }];
		const ws = await startExtension();
		ws.open();
		expect(createWindow).not.toHaveBeenCalled();
		ws.answer({ type: "agent", profile: "assist-agent" });
		await vi.waitFor(() =>
			expect(createWindow).toHaveBeenCalledExactlyOnceWith({
				url: "moz-extension://x/options.html#all-sites",
			}),
		);
		expect(updateTab).not.toHaveBeenCalled();
	});

	it("goes to assist options that are already open", async () => {
		allSites = false;
		tabs = [{ id: 5, windowId: 2, url: "moz-extension://x/options.html" }];
		const ws = await startExtension();
		ws.open();
		ws.answer({ type: "agent", profile: "assist-agent" });
		await vi.waitFor(() =>
			expect(updateWindow).toHaveBeenCalledWith(2, { focused: true }),
		);
		expect(updateTab).toHaveBeenCalledWith(5, {
			url: "moz-extension://x/options.html#all-sites",
		});
		expect(createWindow).not.toHaveBeenCalled();
	});

	it("opens no options when the profile already has all sites", async () => {
		const ws = await startExtension();
		ws.open();
		ws.answer({ type: "agent", profile: "assist-agent" });
		await vi.waitFor(() =>
			expect(stored).toMatchObject({ browserLinkAgentProfile: "assist-agent" }),
		);
		await new Promise((resolve) => setTimeout(resolve));
		expect(createWindow).not.toHaveBeenCalled();
	});

	it("does not claim from other pages", async () => {
		const ws = await startExtension();
		ws.open();
		navigated(1, { url: "http://localhost:3100/backlog?code=c0de" });
		navigated(1, {});
		expect(ws.sent).toHaveLength(1);
		expect(ws.sent[0].browser).not.toHaveProperty("agentProfile");
	});
});
