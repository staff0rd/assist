import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLinkSocket } from "./createLinkSocket";

class FakeWebSocket extends EventTarget {
	static OPEN = 1;
	static opened: { at: number; ws: FakeWebSocket }[] = [];
	readyState = 0;
	send = vi.fn();
	constructor() {
		super();
		FakeWebSocket.opened.push({ at: Date.now(), ws: this });
	}
	open(): void {
		this.readyState = 1;
		this.dispatchEvent(new Event("open"));
	}
	drop(): void {
		this.readyState = 3;
		this.dispatchEvent(new Event("close"));
	}
}

const { opened } = FakeWebSocket;
const probe = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const healthy = async () => Response.json({ nodeName: "n" });

function largestGap(times: number[]): number {
	return Math.max(...times.slice(1).map((at, i) => at - times[i]));
}

async function connectThenDrop(): Promise<number> {
	createLinkSocket(
		async () => () => ({ type: "active" }),
		async () => undefined,
	).ensure();
	await vi.advanceTimersByTimeAsync(0);
	opened[0].ws.open();
	probe.mockClear();
	opened[0].ws.drop();
	return Date.now();
}

describe("createLinkSocket", () => {
	const probedAt: number[] = [];

	beforeEach(() => {
		vi.useFakeTimers();
		opened.length = 0;
		probedAt.length = 0;
		probe.mockReset().mockImplementation(healthy);
		vi.stubGlobal("WebSocket", FakeWebSocket);
		vi.stubGlobal("fetch", probe);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	function serverDown(answer: (init: RequestInit) => Promise<Response>): void {
		probe.mockImplementation((_url, init) => {
			probedAt.push(Date.now());
			return answer(init);
		});
	}

	it("reopens the link within 250ms of a drop", async () => {
		const droppedAt = await connectThenDrop();
		await vi.advanceTimersByTimeAsync(250);
		expect(opened).toHaveLength(2);
		expect(opened[1].at - droppedAt).toBeLessThanOrEqual(250);
	});

	it("retries every second or sooner for 30s, then every 5s, without opening sockets", async () => {
		const droppedAt = await connectThenDrop();
		serverDown(() => Promise.reject(new TypeError("refused")));
		await vi.advanceTimersByTimeAsync(60_000);
		const fast = probedAt.filter((at) => at - droppedAt <= 30_000);
		const slow = probedAt.filter((at) => at - droppedAt > 31_000);
		expect(fast[0] - droppedAt).toBeLessThanOrEqual(250);
		expect(largestGap(fast)).toBeLessThanOrEqual(1_000);
		expect(droppedAt + 30_000 - (fast.at(-1) ?? 0)).toBeLessThanOrEqual(1_000);
		expect(largestGap(slow)).toBe(5_000);
		expect(opened).toHaveLength(1);
	});

	it("still retries every second when the server hangs instead of refusing", async () => {
		vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
			const controller = new AbortController();
			setTimeout(() => controller.abort(), ms);
			return controller.signal;
		});
		await connectThenDrop();
		serverDown(
			({ signal }) =>
				new Promise((_resolve, reject) => {
					signal?.addEventListener("abort", () => reject(signal.reason));
				}),
		);
		await vi.advanceTimersByTimeAsync(20_000);
		expect(probedAt.length).toBeGreaterThanOrEqual(20);
		expect(largestGap(probedAt)).toBeLessThanOrEqual(900);
	});

	it("starts over with a fast retry after a link that came back drops again", async () => {
		await connectThenDrop();
		serverDown(() => Promise.reject(new TypeError("refused")));
		await vi.advanceTimersByTimeAsync(40_000);
		probe.mockImplementation(healthy);
		await vi.advanceTimersByTimeAsync(5_000);
		expect(opened).toHaveLength(2);
		opened[1].ws.open();
		opened[1].ws.drop();
		await vi.advanceTimersByTimeAsync(250);
		expect(opened).toHaveLength(3);
	});
});
