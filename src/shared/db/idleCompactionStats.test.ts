import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./createTestDb";
import type { Db } from "./Db";
import { idleCompactionStats } from "./idleCompactionStats";
import { idleCompactions } from "./idleCompactions";
import { recordIdleCompaction } from "./recordIdleCompaction";

const row = (durationMs: number, withinTtl: boolean) => ({
	sessionId: "7",
	conversationId: "conv-1",
	triggeredAt: new Date("2026-12-05T00:00:00Z"),
	idleMs: 50 * 60_000,
	durationMs,
	contextTokensBefore: 150_000,
	cacheReadTokens: withinTtl ? 140_000 : 0,
	cacheCreationTokens: withinTtl ? 1_000 : 150_000,
	withinTtl,
});

describe("idle compactions", () => {
	let orm: Db;
	let close: () => Promise<void>;

	beforeEach(async () => {
		({ orm, close } = await createTestDb());
		await orm.delete(idleCompactions);
	});

	afterEach(async () => {
		await close();
	});

	it("reports zero with no compactions recorded", async () => {
		expect(await idleCompactionStats(orm)).toEqual({
			count: 0,
			p50DurationMs: null,
			p90DurationMs: null,
			withinTtl: 0,
		});
	});

	it("persists each compaction and reports count, p50/p90 duration and within-TTL count", async () => {
		for (const [ms, hit] of [
			[10_000, true],
			[20_000, true],
			[30_000, false],
			[40_000, true],
			[50_000, true],
		] as const)
			await recordIdleCompaction(orm, row(ms, hit));

		expect(await orm.select().from(idleCompactions)).toHaveLength(5);
		expect(await idleCompactionStats(orm)).toEqual({
			count: 5,
			p50DurationMs: 30_000,
			p90DurationMs: 46_000,
			withinTtl: 4,
		});
	});
});
