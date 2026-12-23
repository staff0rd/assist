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
	let tabs: { url: string }[];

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
		vi.stubGlobal("WebSocket", FakeWebSocket);
		vi.stubGlobal("fetch", async () => new Response());
		vi.stubGlobal("browser", {
			runtime: { getManifest: () => ({ version: "1.2.3" }) },
			tabs: {
				query: async () => tabs,
				onUpdated: {
					addListener: (listener: typeof navigated) => {
						navigated = listener;
					},
				},
			},
			windows: {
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

	it("does not claim from other pages", async () => {
		const ws = await startExtension();
		ws.open();
		navigated(1, { url: "http://localhost:3100/backlog?code=c0de" });
		navigated(1, {});
		expect(ws.sent).toHaveLength(1);
		expect(ws.sent[0].browser).not.toHaveProperty("agentProfile");
	});
});
