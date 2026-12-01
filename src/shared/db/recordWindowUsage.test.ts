import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { RateLimits } from "../RateLimits";
import { createTestDb } from "./createTestDb";
import type { Db } from "./Db";
import type { ResponseUsage } from "./recordPhaseTranscriptUsage";
import { recordUsagePeak } from "./recordUsagePeak";
import { recordWindowUsage } from "./recordWindowUsage";
import { usagePeaks } from "./schema";

describe("recordWindowUsage", () => {
	let orm: Db;
	let close: () => Promise<void>;

	beforeEach(async () => {
		({ orm, close } = await createTestDb());
	});

	afterEach(async () => {
		await close();
	});

	const nowSeconds = Math.floor(Date.now() / 1000);
	const RESETS_AT = nowSeconds + 3600;
	const sevenDay = [{ window: "seven_day" as const, resetsAt: RESETS_AT }];

	const peak = (used_percentage: number) =>
		recordUsagePeak(
			orm,
			{ seven_day: { used_percentage, resets_at: RESETS_AT } } as RateLimits,
			nowSeconds,
		);

	const response = (
		messageId: string,
		extra: Partial<ResponseUsage> = {},
	): ResponseUsage => ({
		messageId,
		inputTokens: 10,
		outputTokens: 5,
		...extra,
	});

	const rows = () =>
		orm
			.select({
				segment: usagePeaks.segment,
				tokensUp: usagePeaks.tokensUp,
				tokensDown: usagePeaks.tokensDown,
				createdAt: usagePeaks.createdAt,
			})
			.from(usagePeaks)
			.orderBy(usagePeaks.segment);

	const tokens = async () =>
		(await rows()).map(({ segment, tokensUp, tokensDown }) => ({
			segment,
			tokensUp,
			tokensDown,
		}));

	const cache = () =>
		orm
			.select({
				tokensDown: usagePeaks.tokensDown,
				cacheWriteTokens: usagePeaks.cacheWriteTokens,
				cacheReadTokens: usagePeaks.cacheReadTokens,
			})
			.from(usagePeaks)
			.orderBy(usagePeaks.segment);

	it("credits cache writes and reads apart from uncached input", async () => {
		await peak(40);

		await recordWindowUsage(orm, sevenDay, [
			response("m1", { cacheCreationTokens: 200, cacheReadTokens: 3000 }),
			response("m2", { cacheReadTokens: 1000 }),
		]);

		expect(await cache()).toEqual([
			{ tokensDown: 20, cacheWriteTokens: 200, cacheReadTokens: 4000 },
		]);
	});

	it("records 0 cache tokens for a cycle credited without any", async () => {
		await peak(40);
		expect(await cache()).toEqual([
			{ tokensDown: 0, cacheWriteTokens: null, cacheReadTokens: null },
		]);

		await recordWindowUsage(orm, sevenDay, [response("m1")]);

		expect(await cache()).toEqual([
			{ tokensDown: 10, cacheWriteTokens: 0, cacheReadTokens: 0 },
		]);
	});

	it("never counts a message twice across re-reads", async () => {
		await peak(40);

		await recordWindowUsage(orm, sevenDay, [response("m1")]);
		await recordWindowUsage(orm, sevenDay, [response("m1"), response("m2")]);

		expect(await tokens()).toEqual([
			{ segment: 0, tokensUp: 10, tokensDown: 20 },
		]);
	});

	it("credits each window independently for the same message", async () => {
		await recordUsagePeak(
			orm,
			{
				five_hour: { used_percentage: 10, resets_at: RESETS_AT },
				seven_day: { used_percentage: 40, resets_at: RESETS_AT },
			} as RateLimits,
			nowSeconds,
		);

		await recordWindowUsage(
			orm,
			[{ window: "five_hour", resetsAt: RESETS_AT }, ...sevenDay],
			[response("m1")],
		);

		const all = await orm
			.select({ window: usagePeaks.window, tokensUp: usagePeaks.tokensUp })
			.from(usagePeaks)
			.orderBy(usagePeaks.window);
		expect(all).toEqual([
			{ window: "five_hour", tokensUp: 5 },
			{ window: "seven_day", tokensUp: 5 },
		]);
	});

	it("credits post-reset spend to the post-reset segment", async () => {
		await peak(80);
		await peak(5);
		const [base, postReset] = await rows();
		const before = base.createdAt.getTime() - 1000;
		const after = postReset.createdAt.getTime() + 1000;

		await recordWindowUsage(orm, sevenDay, [
			response("pre", { timestampMs: before }),
			response("post", { timestampMs: after, outputTokens: 7 }),
			response("untimed", { outputTokens: 1 }),
		]);

		expect(await tokens()).toEqual([
			{ segment: 0, tokensUp: 5, tokensDown: 10 },
			{ segment: 1, tokensUp: 8, tokensDown: 20 },
		]);
	});

	it("skips messages from before the cycle started", async () => {
		await peak(40);
		const eightDaysAgo = Date.now() - 8 * 86_400_000;

		await recordWindowUsage(orm, sevenDay, [
			response("old", { timestampMs: eightDaysAgo }),
		]);

		expect(await tokens()).toEqual([
			{ segment: 0, tokensUp: 0, tokensDown: 0 },
		]);
	});

	it("leaves messages unclaimed until the cycle has a peak", async () => {
		await recordWindowUsage(orm, sevenDay, [response("m1")]);
		await peak(40);

		await recordWindowUsage(orm, sevenDay, [response("m1")]);

		expect(await tokens()).toEqual([
			{ segment: 0, tokensUp: 5, tokensDown: 10 },
		]);
	});

	it("folds a collapsed segment's tokens into the surviving one", async () => {
		await peak(80);
		await peak(5);
		await recordWindowUsage(orm, sevenDay, [
			response("pre", { timestampMs: Date.now() - 60_000 }),
		]);
		await recordWindowUsage(orm, sevenDay, [
			response("post", { cacheReadTokens: 300 }),
		]);

		await peak(90);

		expect(await tokens()).toEqual([
			{ segment: 0, tokensUp: 10, tokensDown: 20 },
		]);
		expect(await cache()).toEqual([
			{ tokensDown: 20, cacheWriteTokens: 0, cacheReadTokens: 300 },
		]);
	});
});
