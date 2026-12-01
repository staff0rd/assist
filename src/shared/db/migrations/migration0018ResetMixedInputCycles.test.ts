import type { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "../createTestDb";
import type { Db } from "../Db";
import { recordWindowUsage } from "../recordWindowUsage";
import { usagePeaks, windowUsageMessages } from "../schema";
import { migration0018ResetMixedInputCycles } from "./migration0018ResetMixedInputCycles";

describe("migration0018ResetMixedInputCycles", () => {
	let orm: Db;
	let close: () => Promise<void>;

	beforeEach(async () => {
		({ orm, close } = await createTestDb());
	});

	afterEach(async () => {
		await close();
	});

	const migrate = () =>
		(orm as unknown as { $client: PGlite }).$client.exec(
			migration0018ResetMixedInputCycles.sql,
		);

	const AFFECTED = Math.floor(Date.now() / 1000) + 3600;
	const EARLIER = 1795957200 - 86400;

	const rows = () =>
		orm
			.select({
				resetsAt: usagePeaks.resetsAt,
				tokensUp: usagePeaks.tokensUp,
				tokensDown: usagePeaks.tokensDown,
				cacheWriteTokens: usagePeaks.cacheWriteTokens,
				cacheReadTokens: usagePeaks.cacheReadTokens,
			})
			.from(usagePeaks)
			.orderBy(usagePeaks.resetsAt);

	beforeEach(async () => {
		await orm.insert(usagePeaks).values([
			{
				window: "seven_day",
				resetsAt: EARLIER,
				usedPercentage: 60,
				tokensUp: 1200,
				tokensDown: 3400,
			},
			{
				window: "seven_day",
				resetsAt: AFFECTED,
				usedPercentage: 40,
				tokensUp: 2_300_000,
				tokensDown: 206_200_000,
			},
		]);
		await orm
			.insert(windowUsageMessages)
			.values({ window: "seven_day", messageId: "m1" });
	});

	it("zeroes affected cycles and clears claims, leaving earlier cycles", async () => {
		await migrate();

		expect(await rows()).toEqual([
			{
				resetsAt: EARLIER,
				tokensUp: 1200,
				tokensDown: 3400,
				cacheWriteTokens: null,
				cacheReadTokens: null,
			},
			{
				resetsAt: AFFECTED,
				tokensUp: 0,
				tokensDown: 0,
				cacheWriteTokens: 0,
				cacheReadTokens: 0,
			},
		]);
		expect(await orm.select().from(windowUsageMessages)).toEqual([]);
	});

	it("re-credits an affected cycle with the split on the next reading", async () => {
		await migrate();

		await recordWindowUsage(
			orm,
			[{ window: "seven_day", resetsAt: AFFECTED }],
			[
				{
					messageId: "m1",
					inputTokens: 10,
					outputTokens: 5,
					cacheCreationTokens: 200,
					cacheReadTokens: 3000,
				},
			],
		);

		expect((await rows())[1]).toEqual({
			resetsAt: AFFECTED,
			tokensUp: 5,
			tokensDown: 10,
			cacheWriteTokens: 200,
			cacheReadTokens: 3000,
		});
	});
});
