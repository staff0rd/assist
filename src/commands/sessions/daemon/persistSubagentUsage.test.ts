import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let orm: Db;
vi.mock("../../../shared/db/getDb", () => ({ getDb: async () => orm }));

import { createTestDb } from "../../../shared/db/createTestDb";
import type { Db } from "../../../shared/db/Db";
import { recordUsagePeak } from "../../../shared/db/recordUsagePeak";
import { items, phaseUsage, usagePeaks } from "../../../shared/db/schema";
import type { RateLimits } from "../../../shared/RateLimits";
import { writeSessionTranscripts } from "../../../test/writeSessionTranscripts";
import { persistPhaseTokens } from "./persistPhaseTokens";
import { persistWindowTokens } from "./persistWindowTokens";
import { readSessionResponses } from "./readSessionResponses";

const nowSeconds = Math.floor(Date.now() / 1000);
const resetsAt = nowSeconds + 3600;
const windows = [
	{ window: "five_hour" as const, resetsAt },
	{ window: "seven_day" as const, resetsAt },
];

describe("persisting sub-agent usage", () => {
	let close: () => Promise<void>;
	let dir: string;

	beforeEach(async () => {
		vi.stubEnv("ASSIST_DATABASE_URL", "postgres://test");
		dir = fs.mkdtempSync(path.join(os.tmpdir(), "subagent-usage-"));
		({ orm, close } = await createTestDb());
		await orm.insert(items).values({ id: 1, origin: "test", name: "Item" });
		const limit = { used_percentage: 40, resets_at: resetsAt };
		await recordUsagePeak(
			orm,
			{ five_hour: limit, seven_day: limit } as RateLimits,
			nowSeconds,
		);
	});

	afterEach(async () => {
		vi.unstubAllEnvs();
		await close();
		fs.rmSync(dir, { recursive: true, force: true });
	});

	const loadSession = () => {
		const transcript = writeSessionTranscripts(
			dir,
			[{ id: "m1", input: 10, output: 1 }],
			{
				"agent-a.jsonl": [{ id: "a1", input: 200, output: 20 }],
				"agent-b.jsonl": [{ id: "b1", input: 3000, output: 300 }],
			},
		);
		return () => readSessionResponses(transcript);
	};

	it("adds sub-agent tokens to the phase once, leaving context % alone", async () => {
		const load = loadSession();

		for (let i = 0; i < 2; i++) {
			await persistPhaseTokens(1, 0, load, 30, windows);

			expect(await orm.select().from(phaseUsage)).toMatchObject([
				{ tokensUp: 321, tokensDown: 3210, peakContextPct: 30 },
			]);
		}
	});

	it("logs the name of a model with no known price", async () => {
		const log = vi.spyOn(console, "log").mockImplementation(() => {});
		const load = async () => [
			{ messageId: "m1", inputTokens: 1, outputTokens: 1, model: "gpt-99" },
		];

		await persistPhaseTokens(1, 0, load, undefined, []);

		expect(log).toHaveBeenCalledWith(
			expect.stringContaining("no known price for gpt-99"),
		);
		log.mockRestore();
	});

	it("adds sub-agent tokens to each rate limit window once", async () => {
		const load = loadSession();
		const credited = {
			tokensUp: 321,
			tokensDown: 3210,
			cacheWriteTokens: 300,
			cacheReadTokens: 3000,
		};

		for (let i = 0; i < 2; i++) {
			await persistWindowTokens(load, windows);

			expect(await orm.select().from(usagePeaks)).toMatchObject([
				credited,
				credited,
			]);
		}
	});
});
