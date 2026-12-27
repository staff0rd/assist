import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBrowserLink } from "./createBrowserLink";
import type { LinkSocket } from "./LinkSocket";

type Sent = { type: string; id: string; prompt?: string; raise?: object };

function connect(link: ReturnType<typeof createBrowserLink>, id: string) {
	const events = new EventEmitter();
	const sent: Sent[] = [];
	const ws = Object.assign(events, {
		send: (data: string) => sent.push(JSON.parse(data)),
	});
	link.attach(ws as unknown as LinkSocket);
	const receive = (message: object) =>
		events.emit("message", JSON.stringify(message));
	receive({ type: "hello", version: "1", browser: { id, name: id } });
	return { sent, receive };
}

async function waitingRequest() {
	const raiseMarked = vi.fn().mockResolvedValue(undefined);
	const link = createBrowserLink({ raiseMarked });
	const asked = connect(link, "a");
	const other = connect(link, "b");
	const onGrant = vi.fn();
	link.request({ op: "read" }, 60_000, "a", onGrant).catch(() => undefined);
	await vi.advanceTimersByTimeAsync(0);
	const { id } = asked.sent[0];
	asked.receive({ type: "grant", id, state: "waiting", wants: "act on x.com" });
	return { link, asked, other, onGrant, id, raiseMarked };
}

describe("askToShowPrompt", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "log").mockImplementation(() => undefined);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("asks the browser showing the prompt, then raises the window it marks", async () => {
		const { link, asked, other, onGrant, id, raiseMarked } =
			await waitingRequest();
		expect(onGrant).toHaveBeenCalledWith(expect.objectContaining({ id }));

		const reply = link.showPrompt(id, 1000);
		const message = asked.sent[1];
		expect(message).toMatchObject({ type: "show-prompt", prompt: id });
		expect(message.id).not.toBe(id);
		expect(other.sent).toEqual([]);

		asked.receive({ type: "raise", id: message.id, windowId: 3 });
		await vi.advanceTimersByTimeAsync(0);
		expect(raiseMarked).toHaveBeenCalledOnce();
		expect(asked.sent[2]).toEqual({ type: "raised", id: message.id, ok: true });
		asked.receive({ type: "response", id: message.id, ok: true, result: {} });
		await expect(reply).resolves.toMatchObject({ ok: true });
	});

	it("fails when an older extension never answers", async () => {
		const { link, id } = await waitingRequest();
		const failure = expect(link.showPrompt(id, 1000)).rejects.toMatchObject({
			status: 504,
		});
		await vi.advanceTimersByTimeAsync(1000);
		await failure;
	});

	it("refuses a request that is not waiting", async () => {
		const { link } = await waitingRequest();
		await expect(link.showPrompt("nope", 1000)).rejects.toMatchObject({
			status: 404,
		});
	});
});
