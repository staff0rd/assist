import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { IdleCompactionSettings } from "../../../../../shared/types";
import { daemonLog } from "../../daemonLog";
import { createSdkSessionProcess } from "../createSdkSessionProcess";
import { createSdkTurnTracker } from "../createSdkTurnTracker";
import type { TurnCacheUsage } from "../DrivenTurnEvent";
import { observeSdkTurns } from "../observeSdkTurns";
import { createIdleCompaction } from "./createIdleCompaction";

vi.mock("../../daemonLog", () => ({ daemonLog: vi.fn() }));

const MINUTE = 60_000;

function setup(overrides: Partial<IdleCompactionSettings> = {}) {
	const settings = {
		enabled: true,
		idleMinutes: 50,
		minTokens: 100,
		...overrides,
	};
	const control = createSdkSessionProcess("7", new AbortController());
	const push = vi.fn();
	const record = vi.fn();
	const compaction = createIdleCompaction("session 7", {
		settings: () => settings,
		isBusy: () => turn.isBusy(),
		send: (text) => turn.send(text),
		record,
	});
	const turn = observeSdkTurns(
		createSdkTurnTracker("session 7", control, push),
		compaction,
	);
	const endTurn = (tokens: number, usage?: TurnCacheUsage) => {
		turn.setContextTokens(tokens, usage);
		turn.setStatus("waiting");
	};
	const logged = (text: string) =>
		vi
			.mocked(daemonLog)
			.mock.calls.some(([line]) => String(line).includes(text));
	return { settings, turn, push, record, endTurn, logged };
}

describe("createIdleCompaction", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
	});
	afterEach(() => vi.useRealTimers());

	it("sends /compact once the session has been idle for idleMinutes over the threshold", () => {
		const { push, endTurn, logged } = setup();
		endTurn(150);
		vi.advanceTimersByTime(50 * MINUTE - 1);
		expect(push).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(push).toHaveBeenCalledExactlyOnceWith("/compact");
		expect(
			logged(
				"idle compaction triggered: sending /compact, idle 50.0m, context 150 tokens",
			),
		).toBe(true);
	});

	it("sends nothing more while the compaction turn runs", () => {
		const { push, endTurn } = setup();
		endTurn(150);
		vi.advanceTimersByTime(200 * MINUTE);
		expect(push).toHaveBeenCalledTimes(1);
	});

	it("logs completion when the compaction turn ends and re-arms against the compacted context", () => {
		const { push, endTurn, logged } = setup();
		endTurn(150);
		vi.advanceTimersByTime(50 * MINUTE);
		vi.advanceTimersByTime(30_000);
		endTurn(20);
		expect(
			logged("idle compaction completed in 30.0s, context 150 -> 20 tokens"),
		).toBe(true);
		vi.advanceTimersByTime(50 * MINUTE);
		expect(push).toHaveBeenCalledTimes(1);
		expect(
			logged(
				"skipped: context below 100 tokens, idle 50.0m, context 20 tokens",
			),
		).toBe(true);
	});

	it("records the compaction turn's cache usage, marking a warm cache as within the TTL", () => {
		const { endTurn, record, logged } = setup();
		endTurn(150);
		vi.advanceTimersByTime(50 * MINUTE);
		const triggeredAt = new Date();
		vi.advanceTimersByTime(30_000);
		endTurn(20, {
			conversationId: "conv-1",
			cacheReadTokens: 140,
			cacheCreationTokens: 10,
		});
		expect(record).toHaveBeenCalledExactlyOnceWith({
			conversationId: "conv-1",
			cacheReadTokens: 140,
			cacheCreationTokens: 10,
			triggeredAt,
			idleMs: 50 * MINUTE,
			durationMs: 30_000,
			contextTokensBefore: 150,
			withinTtl: true,
		});
		expect(logged("cache hit (read 140, created 10)")).toBe(true);
	});

	it("marks a compaction that re-wrote the cache as a miss", () => {
		const { endTurn, record, logged } = setup();
		endTurn(150);
		vi.advanceTimersByTime(50 * MINUTE);
		endTurn(20, {
			conversationId: "conv-1",
			cacheReadTokens: 0,
			cacheCreationTokens: 150,
		});
		expect(record).toHaveBeenCalledWith(
			expect.objectContaining({ withinTtl: false }),
		);
		expect(logged("cache miss (read 0, created 150)")).toBe(true);
	});

	it("records nothing for an ordinary turn", () => {
		const { endTurn, record } = setup();
		endTurn(150, {
			conversationId: "conv-1",
			cacheReadTokens: 140,
			cacheCreationTokens: 10,
		});
		expect(record).not.toHaveBeenCalled();
	});

	it("skips and logs when context is below minTokens", () => {
		const { push, endTurn, logged } = setup();
		endTurn(99);
		vi.advanceTimersByTime(50 * MINUTE);
		expect(push).not.toHaveBeenCalled();
		expect(logged("skipped: context below 100 tokens")).toBe(true);
	});

	it("compacts at exactly minTokens", () => {
		const { push, endTurn } = setup();
		endTurn(100);
		vi.advanceTimersByTime(50 * MINUTE);
		expect(push).toHaveBeenCalledWith("/compact");
	});

	it("skips and logs when disabled", () => {
		const { push, endTurn, logged } = setup({ enabled: false });
		endTurn(150);
		vi.advanceTimersByTime(50 * MINUTE);
		expect(push).not.toHaveBeenCalled();
		expect(logged("skipped: disabled")).toBe(true);
	});

	it("never compacts a busy session", () => {
		const { push, turn, endTurn } = setup();
		endTurn(150);
		turn.setStatus("running");
		vi.advanceTimersByTime(200 * MINUTE);
		expect(push).not.toHaveBeenCalled();
	});

	it("resets the idle timer on a new message and re-arms from that turn's end", () => {
		const { push, turn, endTurn } = setup();
		endTurn(150);
		vi.advanceTimersByTime(40 * MINUTE);
		turn.send("hello");
		expect(push).toHaveBeenLastCalledWith("hello");
		vi.advanceTimersByTime(20 * MINUTE);
		endTurn(150);
		vi.advanceTimersByTime(49 * MINUTE);
		expect(push).not.toHaveBeenCalledWith("/compact");
		vi.advanceTimersByTime(MINUTE);
		expect(push).toHaveBeenLastCalledWith("/compact");
	});

	it("uses the configured idleMinutes", () => {
		const { push, endTurn } = setup({ idleMinutes: 1 });
		endTurn(150);
		vi.advanceTimersByTime(MINUTE);
		expect(push).toHaveBeenCalledWith("/compact");
	});

	it("stops the timer when the session ends", () => {
		const { push, turn, endTurn } = setup();
		endTurn(150);
		turn.stopProcessWatch();
		vi.advanceTimersByTime(50 * MINUTE);
		expect(push).not.toHaveBeenCalled();
	});

	it("arms a resumed session from its last turn's end with the remaining idle time", () => {
		const { push, turn, logged } = setup();
		turn.resumed({ tokens: 150, lastTurnEnd: Date.now() - 45 * MINUTE });
		expect(
			logged("idle compaction armed on resume: idle 45.0m, context 150 tokens"),
		).toBe(true);
		vi.advanceTimersByTime(5 * MINUTE - 1);
		expect(push).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(push).toHaveBeenCalledWith("/compact");
	});

	it("skips a resumed session already idle past the cache TTL", () => {
		const { push, turn, logged } = setup();
		turn.resumed({ tokens: 150, lastTurnEnd: Date.now() - 7 * 60 * MINUTE });
		vi.advanceTimersByTime(0);
		expect(push).not.toHaveBeenCalled();
		expect(logged("skipped: cache already expired, idle 420.0m")).toBe(true);
	});

	it("ignores a resume state older than a turn that has since ended", () => {
		const { push, turn, endTurn } = setup();
		const resumedAt = Date.now();
		vi.advanceTimersByTime(MINUTE);
		endTurn(150);
		turn.resumed({ tokens: 150, lastTurnEnd: resumedAt });
		vi.advanceTimersByTime(49 * MINUTE);
		expect(push).not.toHaveBeenCalled();
		vi.advanceTimersByTime(MINUTE);
		expect(push).toHaveBeenCalledWith("/compact");
	});
});
