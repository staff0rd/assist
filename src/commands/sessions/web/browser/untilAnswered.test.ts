import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBrowserLink } from "./createBrowserLink";
import type { LinkSocket } from "./LinkSocket";

const HOURS = 5 * 60 * 60_000;

async function asked(untilAnswered?: boolean) {
	const link = createBrowserLink();
	const sent: { id: string }[] = [];
	const ws = Object.assign(new EventEmitter(), {
		send: (data: string) => sent.push(JSON.parse(data)),
	});
	link.attach(ws as unknown as LinkSocket);
	const receive = (message: object) =>
		ws.emit("message", JSON.stringify(message));
	receive({ type: "hello", version: "1", browser: { id: "a", name: "F" } });
	const reply = link.request({ op: "read", untilAnswered }, 60_000, "a");
	const settled = vi.fn();
	reply.then(settled, settled);
	await vi.advanceTimersByTimeAsync(0);
	const { id } = sent[0];
	const grant = (state: string) =>
		receive({ type: "grant", id, state, wants: "act on x.com" });
	grant("waiting");
	return { ws, reply, settled, grant };
}

describe("a request that waits until the user answers", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "log").mockImplementation(() => undefined);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("has no time limit while asking, and one again after the answer", async () => {
		const { settled, grant } = await asked(true);
		await vi.advanceTimersByTimeAsync(HOURS);
		expect(settled).not.toHaveBeenCalled();
		grant("answered");
		await vi.advanceTimersByTimeAsync(60_000);
		expect(settled).toHaveBeenCalledWith(
			expect.objectContaining({ status: 504 }),
		);
	});

	it("keeps its time limit outside a session", async () => {
		const { settled } = await asked();
		await vi.advanceTimersByTimeAsync(60_000);
		expect(settled).toHaveBeenCalledWith(
			expect.objectContaining({ status: 504 }),
		);
	});

	it("says that Firefox went away before the user answered", async () => {
		const { ws, reply } = await asked(true);
		ws.emit("close");
		await expect(reply).rejects.toThrow(
			"Firefox closed or lost its connection to assist before the user answered the request to let assist act on x.com",
		);
	});
});
