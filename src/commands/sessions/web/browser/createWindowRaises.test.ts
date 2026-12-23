import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBrowserLink, type LinkSocket } from "./createBrowserLink";

type Sent = {
	type: string;
	id: string;
	raise?: { marker: string; shownWindowId?: number };
};

function browser(link: ReturnType<typeof createBrowserLink>, id: string) {
	const events = new EventEmitter();
	const sent: Sent[] = [];
	const ws = Object.assign(events, {
		send: (data: string) => sent.push(JSON.parse(data)),
	});
	link.attach(ws as unknown as LinkSocket);
	const receive = (message: object) =>
		events.emit("message", JSON.stringify(message));
	receive({ type: "hello", version: "1", browser: { id, name: id } });
	const ask = async () => {
		link.request({ op: "read" }, 1000, id).catch(() => undefined);
		await flush();
		return sent.filter(({ type }) => type === "request").at(-1) as Sent;
	};
	return { sent, receive, ask, close: () => events.emit("close") };
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe("createWindowRaises", () => {
	afterEach(() => vi.restoreAllMocks());

	it("raises the window marked for the request, then says so", async () => {
		const raiseMarked = vi.fn().mockResolvedValue(undefined);
		const a = browser(createBrowserLink({ raiseMarked }), "a");
		const { id, raise } = await a.ask();
		a.receive({ type: "raise", id, windowId: 3 });
		await flush();
		expect(raiseMarked).toHaveBeenCalledWith(raise?.marker);
		expect(a.sent.at(-1)).toEqual({ type: "raised", id, ok: true });
	});

	it("tells a browser which window it showed last until another is used", async () => {
		const link = createBrowserLink({ raiseMarked: async () => undefined });
		const a = browser(link, "a");
		const b = browser(link, "b");
		const first = await a.ask();
		expect(first.raise?.shownWindowId).toBeUndefined();
		a.receive({ type: "raise", id: first.id, windowId: 3 });
		expect((await a.ask()).raise?.shownWindowId).toBe(3);
		const other = await b.ask();
		expect(other.raise?.shownWindowId).toBeUndefined();
		b.receive({ type: "raise", id: other.id, windowId: 3 });
		expect((await a.ask()).raise?.shownWindowId).toBeUndefined();
	});

	it("answers the browser when raising fails", async () => {
		const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
		const raiseMarked = vi.fn().mockRejectedValue(new Error("no powershell"));
		const a = browser(createBrowserLink({ raiseMarked }), "a");
		const { id } = await a.ask();
		a.receive({ type: "raise", id, windowId: 3 });
		await flush();
		expect(a.sent.at(-1)).toEqual({ type: "raised", id, ok: false });
		expect(log).toHaveBeenCalledWith(expect.stringContaining("no powershell"));
	});

	it("ignores a raise for a request it did not send", async () => {
		const raiseMarked = vi.fn();
		const a = browser(createBrowserLink({ raiseMarked }), "a");
		a.receive({ type: "raise", id: "'; evil", windowId: 3 });
		await flush();
		expect(raiseMarked).not.toHaveBeenCalled();
	});

	it("offers no raise where windows cannot be raised", async () => {
		const a = browser(createBrowserLink(), "a");
		expect((await a.ask()).raise).toBeUndefined();
	});

	describe("with a tiler", () => {
		const raiseMarked = vi.fn();
		const tiler = { opened: vi.fn(), mayHaveClosed: vi.fn() };
		beforeEach(() => {
			vi.spyOn(console, "log").mockImplementation(() => undefined);
			raiseMarked.mockReset().mockResolvedValue(undefined);
			tiler.opened.mockReset().mockResolvedValue(undefined);
			tiler.mayHaveClosed.mockReset();
		});
		const linked = () =>
			browser(createBrowserLink({ raiseMarked, tiler }), "a");

		it("tiles a window that has just opened, and only raises others", async () => {
			const a = linked();
			const first = await a.ask();
			a.receive({ type: "raise", id: first.id, windowId: 3, opened: true });
			await flush();
			expect(tiler.opened).toHaveBeenCalledWith(first.raise?.marker);
			expect(raiseMarked).not.toHaveBeenCalled();
			expect(a.sent.at(-1)).toMatchObject({ type: "raised", ok: true });

			const second = await a.ask();
			a.receive({ type: "raise", id: second.id, windowId: 3 });
			await flush();
			expect(tiler.opened).toHaveBeenCalledOnce();
			expect(raiseMarked).toHaveBeenCalledWith(second.raise?.marker);
		});

		it("logs why a window could not be tiled, and still raises it", async () => {
			tiler.opened.mockRejectedValue(new Error("no such monitor"));
			const a = linked();
			const { id } = await a.ask();
			a.receive({ type: "raise", id, windowId: 3, opened: true });
			await flush();
			expect(console.log).toHaveBeenCalledWith(
				expect.stringContaining("no such monitor"),
			);
			expect(raiseMarked).toHaveBeenCalledOnce();
			expect(a.sent.at(-1)).toMatchObject({ type: "raised", ok: true });
		});

		it("checks for closed windows when one closes, and when a browser goes or comes back", () => {
			const a = linked();
			expect(tiler.mayHaveClosed).toHaveBeenCalledTimes(1);
			a.receive({ type: "window-closed" });
			expect(tiler.mayHaveClosed).toHaveBeenCalledTimes(2);
			a.close();
			expect(tiler.mayHaveClosed).toHaveBeenCalledTimes(3);
		});
	});
});
