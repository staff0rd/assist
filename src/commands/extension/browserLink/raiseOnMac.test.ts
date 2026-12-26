import { describe, expect, it } from "vitest";
import type { browserApi } from "./browserApi";
import { raisedReplies } from "./raisedReplies";
import { raiseOnMac } from "./raiseOnMac";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const MARKER = "assist-12345678 ";

async function raise(opened: boolean, { tiles = true, marks = true } = {}) {
	const calls: unknown[] = [];
	const update = async (_windowId: number, props: object) => {
		calls.push(props);
		if ("titlePreface" in props && !marks) throw new Error("no");
	};
	const ws = {
		readyState: WebSocket.OPEN,
		send: () => {
			calls.push("raise");
			queueMicrotask(() => raisedReplies.settle("r1", tiles));
		},
	};
	const shown = await raiseOnMac(
		{ windows: { update } } as unknown as Api,
		ws as unknown as WebSocket,
		{ id: "r1", marker: MARKER, windowId: 3, opened },
	);
	return { calls, shown };
}

const mark = { titlePreface: MARKER };
const unmark = { titlePreface: "" };
const focus = { focused: true };

describe("raiseOnMac", () => {
	it("marks a window that has just opened until the server has tiled it", async () => {
		await expect(raise(true)).resolves.toEqual({
			calls: [mark, "raise", unmark, focus],
			shown: true,
		});
	});

	it("does not mark a window that was already open", async () => {
		expect((await raise(false)).calls).toEqual(["raise", focus]);
	});

	it("still raises a window that Firefox will not mark", async () => {
		await expect(raise(true, { marks: false })).resolves.toMatchObject({
			shown: true,
		});
	});

	it("removes the mark and leaves focus alone when the server can't hand it back", async () => {
		await expect(raise(true, { tiles: false })).resolves.toEqual({
			calls: [mark, "raise", unmark],
			shown: false,
		});
	});
});
