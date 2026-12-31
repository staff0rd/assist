import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "./createTestDb";
import type { Db } from "./Db";
import type { ItemUsageSort } from "./parseItemUsageSort";
import { itemUsageStats } from "./itemUsageStats";
import { listItemUsageSummaries } from "./listItemUsageSummaries";
import { items, phaseSessions, phaseUsage, planPhases } from "./schema";

describe("listItemUsageSummaries", () => {
	let orm: Db;
	let close: () => Promise<void>;

	beforeAll(async () => {
		({ orm, close } = await createTestDb());
	});

	afterEach(async () => {
		await orm.delete(phaseUsage);
		await orm.delete(phaseSessions);
		await orm.delete(planPhases);
		await orm.delete(items);
	});

	afterAll(async () => {
		await close();
	});

	const addItem = (
		id: number,
		overrides: Partial<typeof items.$inferInsert> = {},
	) =>
		orm.insert(items).values({
			id,
			origin: "github.com/acme/assist",
			name: `Item ${id}`,
			...overrides,
		});

	const addPhases = (itemId: number, count: number) =>
		orm.insert(planPhases).values(
			Array.from({ length: count }, (_, idx) => ({
				itemId,
				idx,
				name: `Phase ${idx + 1}`,
			})),
		);

	const addUsage = (
		itemId: number,
		phaseIdx: number,
		usage: {
			tokensUp: number;
			tokensDown: number;
			activeMs: number;
			peakContextPct: number;
			cacheWriteTokens?: number;
			cacheReadTokens?: number;
			costUsd?: number;
		},
	) => orm.insert(phaseUsage).values({ itemId, phaseIdx, ...usage });

	const addSession = (itemId: number, phaseIdx: number, createdAt: string) =>
		orm.insert(phaseSessions).values({
			itemId,
			phaseIdx,
			claudeSessionId: `${itemId}-${phaseIdx}`,
			hostname: "host",
			osUser: "user",
			createdAt: new Date(createdAt),
		});

	describe("when nothing has recorded usage", () => {
		it("returns no rows and counts zero", async () => {
			await addItem(1);

			expect(await listItemUsageSummaries(orm)).toEqual([]);
			expect((await itemUsageStats(orm)).itemCount).toBe(0);
		});
	});

	describe("when an item recorded usage across several phases", () => {
		it("sums tokens and active time, peaks context and counts phases", async () => {
			await addItem(1, { type: "bug", status: "done" });
			await addPhases(1, 3);
			await addUsage(1, 0, {
				tokensUp: 1_000,
				tokensDown: 100,
				activeMs: 60_000,
				peakContextPct: 42,
			});
			await addUsage(1, 1, {
				tokensUp: 2_000,
				tokensDown: 300,
				activeMs: 120_000,
				peakContextPct: 71,
			});
			await addSession(1, 0, "2026-09-01T10:00:00Z");
			await addSession(1, 1, "2026-09-02T11:00:00Z");

			expect(await listItemUsageSummaries(orm)).toEqual([
				{
					id: 1,
					origin: "github.com/acme/assist",
					type: "bug",
					name: "Item 1",
					status: "done",
					phaseCount: 3,
					recordedPhases: 2,
					tokensUp: 3_000,
					tokensDown: 400,
					cacheWriteTokens: null,
					cacheReadTokens: null,
					costUsd: null,
					activeMs: 180_000,
					peakContextPct: 71,
					lastPhaseAt: "2026-09-02T11:00:00.000Z",
				},
			]);
			expect((await itemUsageStats(orm)).itemCount).toBe(1);
		});
	});

	describe("cached tokens and cost", () => {
		const usage = {
			tokensUp: 1,
			tokensDown: 1,
			activeMs: 1,
			peakContextPct: 1,
		};

		const figures = async () =>
			(await listItemUsageSummaries(orm)).map((row) => [
				row.cacheWriteTokens,
				row.cacheReadTokens,
				row.costUsd,
			]);

		it("sums phases that all recorded them, keeping zero as zero", async () => {
			await addItem(1);
			for (const [phase, read] of [
				[0, 100],
				[1, 50],
			] as const)
				await addUsage(1, phase, {
					...usage,
					cacheWriteTokens: 0,
					cacheReadTokens: read,
					costUsd: 0.25,
				});

			expect(await figures()).toEqual([[0, 150, 0.5]]);
		});

		it("is null when any phase with tokens lacks the figure", async () => {
			await addItem(1);
			await addUsage(1, 0, usage);
			await addUsage(1, 1, {
				...usage,
				cacheWriteTokens: 10,
				cacheReadTokens: 20,
				costUsd: 0.75,
			});

			expect(await figures()).toEqual([[null, null, null]]);
		});

		it("ignores a phase that has only active time", async () => {
			await addItem(1);
			await addUsage(1, 0, { ...usage, tokensUp: 0, tokensDown: 0 });
			await addUsage(1, 1, {
				...usage,
				cacheWriteTokens: 10,
				cacheReadTokens: 20,
				costUsd: 0.75,
			});

			expect(await figures()).toEqual([[10, 20, 0.75]]);
		});

		it("sorts by each figure with nulls last either way", async () => {
			for (const id of [1, 2, 3]) await addItem(id);
			await addUsage(1, 0, {
				...usage,
				cacheWriteTokens: 10,
				cacheReadTokens: 90,
				costUsd: 0,
			});
			await addUsage(2, 0, {
				...usage,
				cacheWriteTokens: 20,
				cacheReadTokens: 80,
				costUsd: 12.5,
			});
			await addUsage(3, 0, usage);
			const ids = async (sort: ItemUsageSort) =>
				(await listItemUsageSummaries(orm, { sort })).map((row) => row.id);

			expect(await ids({ field: "cost", direction: "desc" })).toEqual([
				2, 1, 3,
			]);
			expect(await ids({ field: "cost", direction: "asc" })).toEqual([1, 2, 3]);
			expect(await ids({ field: "cacheWrite", direction: "desc" })).toEqual([
				2, 1, 3,
			]);
			expect(await ids({ field: "cacheWrite", direction: "asc" })).toEqual([
				1, 2, 3,
			]);
			expect(await ids({ field: "cacheRead", direction: "desc" })).toEqual([
				1, 2, 3,
			]);
			expect(await ids({ field: "cacheRead", direction: "asc" })).toEqual([
				2, 1, 3,
			]);
		});
	});

	describe("when an item has usage but no plan or sessions", () => {
		it("reports no planned phases and no last activity", async () => {
			await addItem(7);
			await addUsage(7, 0, {
				tokensUp: 5,
				tokensDown: 6,
				activeMs: 7,
				peakContextPct: 8,
			});

			const [row] = await listItemUsageSummaries(orm);
			expect(row?.phaseCount).toBe(0);
			expect(row?.recordedPhases).toBe(1);
			expect(row?.lastPhaseAt).toBeNull();
		});
	});

	describe("when several items recorded usage", () => {
		const seed = async () => {
			for (const [id, at] of [
				[1, "2026-09-01T00:00:00Z"],
				[2, "2026-09-03T00:00:00Z"],
				[3, "2026-09-02T00:00:00Z"],
			] as const) {
				await addItem(id);
				await addUsage(id, 0, {
					tokensUp: id,
					tokensDown: id,
					activeMs: id,
					peakContextPct: id,
				});
				await addSession(id, 0, at);
			}
			await addItem(4);
			await addUsage(4, 0, {
				tokensUp: 4,
				tokensDown: 4,
				activeMs: 4,
				peakContextPct: 4,
			});
		};

		it("orders by last phase activity, newest first, untracked items last", async () => {
			await seed();

			const rows = await listItemUsageSummaries(orm);

			expect(rows.map((r) => r.id)).toEqual([2, 3, 1, 4]);
		});

		it("pages within that order and counts every item with usage", async () => {
			await seed();

			const page0 = await listItemUsageSummaries(orm, { limit: 2, offset: 0 });
			const page1 = await listItemUsageSummaries(orm, { limit: 2, offset: 2 });

			expect(page0.map((r) => r.id)).toEqual([2, 3]);
			expect(page1.map((r) => r.id)).toEqual([1, 4]);
			expect((await itemUsageStats(orm)).itemCount).toBe(4);
		});
	});

	describe("when a sort is requested", () => {
		const seed = async () => {
			await addItem(1);
			await addPhases(1, 4);
			await addUsage(1, 0, {
				tokensUp: 100,
				tokensDown: 10,
				activeMs: 30_000,
				peakContextPct: 80,
			});
			await addSession(1, 0, "2026-09-01T00:00:00Z");
			await addItem(2);
			await addPhases(2, 2);
			await addUsage(2, 0, {
				tokensUp: 900,
				tokensDown: 90,
				activeMs: 10_000,
				peakContextPct: 20,
			});
			await addSession(2, 0, "2026-09-05T00:00:00Z");
		};

		const ids = async (sort: ItemUsageSort) =>
			(await listItemUsageSummaries(orm, { sort })).map((row) => row.id);

		it("orders by each sortable field", async () => {
			await seed();

			expect(await ids({ field: "phases", direction: "desc" })).toEqual([1, 2]);
			expect(await ids({ field: "active", direction: "desc" })).toEqual([1, 2]);
			expect(await ids({ field: "input", direction: "desc" })).toEqual([2, 1]);
			expect(await ids({ field: "output", direction: "desc" })).toEqual([2, 1]);
			expect(await ids({ field: "peakContext", direction: "desc" })).toEqual([
				1, 2,
			]);
			expect(await ids({ field: "lastPhase", direction: "desc" })).toEqual([
				2, 1,
			]);
		});

		it("reverses the order when ascending", async () => {
			await seed();

			expect(await ids({ field: "phases", direction: "asc" })).toEqual([2, 1]);
			expect(await ids({ field: "output", direction: "asc" })).toEqual([1, 2]);
			expect(await ids({ field: "lastPhase", direction: "asc" })).toEqual([
				1, 2,
			]);
		});

		it("keeps items with no phase session last either way", async () => {
			await seed();
			await addItem(3);
			await addUsage(3, 0, {
				tokensUp: 1,
				tokensDown: 1,
				activeMs: 1,
				peakContextPct: 1,
			});

			expect(await ids({ field: "lastPhase", direction: "desc" })).toEqual([
				2, 1, 3,
			]);
			expect(await ids({ field: "lastPhase", direction: "asc" })).toEqual([
				1, 2, 3,
			]);
		});
	});

	describe("when items differ in status", () => {
		const seed = async () => {
			for (const [id, status] of [
				[1, "done"],
				[2, "in-progress"],
				[3, "todo"],
				[4, "wontdo"],
			] as const) {
				await addItem(id, { status });
				await addUsage(id, 0, {
					tokensUp: id,
					tokensDown: id,
					activeMs: id,
					peakContextPct: id,
				});
			}
		};

		it("keeps only done items", async () => {
			await seed();

			const rows = await listItemUsageSummaries(orm, { status: "done" });

			expect(rows.map((r) => r.id)).toEqual([1]);
		});

		it("treats every item that is neither done nor wontdo as running", async () => {
			await seed();

			const rows = await listItemUsageSummaries(orm, { status: "running" });

			expect(rows.map((r) => r.id)).toEqual([3, 2]);
		});

		it("keeps every status when no status filter is given", async () => {
			await seed();

			const rows = await listItemUsageSummaries(orm);

			expect(rows.map((r) => r.id).sort()).toEqual([1, 2, 3, 4]);
		});
	});

	describe("when items span several repos", () => {
		it("keeps only the requested origin", async () => {
			await addItem(1, { origin: "github.com/acme/assist" });
			await addItem(2, { origin: "github.com/acme/apm" });
			for (const id of [1, 2]) {
				await addUsage(id, 0, {
					tokensUp: id,
					tokensDown: id,
					activeMs: id,
					peakContextPct: id,
				});
			}

			const rows = await listItemUsageSummaries(orm, {
				origin: "github.com/acme/apm",
			});

			expect(rows.map((r) => r.id)).toEqual([2]);
		});
	});
});
