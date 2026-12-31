import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./createTestDb";
import type { Db } from "./Db";
import { recordPhaseActiveMs } from "./recordPhaseActiveMs";
import { recordPhaseTranscriptUsage } from "./recordPhaseTranscriptUsage";
import { items, phaseUsage } from "./schema";

describe("recordPhaseTranscriptUsage", () => {
	let orm: Db;
	let close: () => Promise<void>;

	beforeEach(async () => {
		({ orm, close } = await createTestDb());
		await orm.insert(items).values({ id: 1, origin: "test", name: "Item" });
	});

	afterEach(async () => {
		await close();
	});

	const rows = () =>
		orm
			.select()
			.from(phaseUsage)
			.orderBy(phaseUsage.itemId, phaseUsage.phaseIdx);

	const response = (
		messageId: string,
		inputTokens: number,
		outputTokens: number,
	) => ({
		messageId,
		inputTokens,
		outputTokens,
	});

	it("accumulates output→up and input→down for new responses", async () => {
		const delta = await recordPhaseTranscriptUsage(orm, 1, 0, [
			response("msg_a", 100, 20),
			response("msg_b", 50, 10),
		]);

		expect(delta).toMatchObject({ tokensUp: 30, tokensDown: 150 });
		expect(await rows()).toMatchObject([
			{ itemId: 1, phaseIdx: 0, tokensUp: 30, tokensDown: 150 },
		]);
	});

	it("counts each message.id exactly once across repeated reads", async () => {
		await recordPhaseTranscriptUsage(orm, 1, 0, [response("msg_a", 100, 20)]);

		const delta = await recordPhaseTranscriptUsage(orm, 1, 0, [
			response("msg_a", 100, 20),
			response("msg_b", 40, 8),
		]);

		expect(delta).toMatchObject({ tokensUp: 8, tokensDown: 40 });
		expect(await rows()).toMatchObject([{ tokensUp: 28, tokensDown: 140 }]);
	});

	it("is a no-op when every response was already counted", async () => {
		const seen = [response("msg_a", 100, 20)];
		await recordPhaseTranscriptUsage(orm, 1, 0, seen);

		const delta = await recordPhaseTranscriptUsage(orm, 1, 0, seen);

		expect(delta).toMatchObject({ tokensUp: 0, tokensDown: 0 });
		expect(await rows()).toMatchObject([{ tokensUp: 20, tokensDown: 100 }]);
	});

	it("dedups duplicate ids within a single call", async () => {
		const delta = await recordPhaseTranscriptUsage(orm, 1, 0, [
			response("msg_a", 100, 20),
			response("msg_a", 100, 20),
		]);

		expect(delta).toMatchObject({ tokensUp: 20, tokensDown: 100 });
		expect(await rows()).toMatchObject([{ tokensUp: 20, tokensDown: 100 }]);
	});

	it("keeps phases independent", async () => {
		await recordPhaseTranscriptUsage(orm, 1, 0, [response("msg_a", 100, 20)]);
		await recordPhaseTranscriptUsage(orm, 1, 1, [response("msg_a", 30, 5)]);

		expect(await rows()).toMatchObject([
			{ phaseIdx: 0, tokensUp: 20, tokensDown: 100 },
			{ phaseIdx: 1, tokensUp: 5, tokensDown: 30 },
		]);
	});

	it("adds tokens onto an active-only row without disturbing active_ms", async () => {
		await recordPhaseActiveMs(orm, 1, 0, 1000);

		await recordPhaseTranscriptUsage(orm, 1, 0, [response("msg_a", 100, 20)]);

		expect(await rows()).toMatchObject([
			{ activeMs: 1000, tokensUp: 20, tokensDown: 100 },
		]);
	});

	describe("cached tokens", () => {
		const cached = (messageId: string, write: number, read: number) => ({
			...response(messageId, 100, 20),
			cacheCreationTokens: write,
			cacheReadTokens: read,
		});

		it("accumulates cache writes and reads across calls", async () => {
			await recordPhaseTranscriptUsage(orm, 1, 0, [cached("msg_a", 500, 9000)]);
			await recordPhaseTranscriptUsage(orm, 1, 0, [
				cached("msg_a", 500, 9000),
				cached("msg_b", 0, 1000),
			]);

			expect(await rows()).toMatchObject([
				{ cacheWriteTokens: 500, cacheReadTokens: 10_000 },
			]);
		});

		it("records a response with only cached tokens and adds to it", async () => {
			await recordPhaseTranscriptUsage(orm, 1, 0, [
				{ ...cached("msg_a", 0, 9000), inputTokens: 0, outputTokens: 0 },
			]);
			await recordPhaseTranscriptUsage(orm, 1, 0, [cached("msg_b", 5, 1000)]);

			expect(await rows()).toMatchObject([
				{
					tokensUp: 20,
					tokensDown: 100,
					cacheWriteTokens: 5,
					cacheReadTokens: 10_000,
				},
			]);
		});

		it("records zero when the responses reported no cached tokens", async () => {
			await recordPhaseTranscriptUsage(orm, 1, 0, [cached("msg_a", 0, 0)]);

			expect(await rows()).toMatchObject([
				{ cacheWriteTokens: 0, cacheReadTokens: 0 },
			]);
		});

		it("keeps cache writes null when the harness never reports them", async () => {
			const codex = { ...response("codex:a", 100, 20), cacheReadTokens: 700 };
			await recordPhaseTranscriptUsage(orm, 1, 0, [codex]);
			await recordPhaseTranscriptUsage(orm, 1, 0, [cached("msg_b", 5, 300)]);

			expect(await rows()).toMatchObject([
				{ cacheWriteTokens: null, cacheReadTokens: 1000 },
			]);
		});

		it("keeps null on a phase whose earlier tokens lack the figures", async () => {
			await orm
				.insert(phaseUsage)
				.values({ itemId: 1, phaseIdx: 0, tokensUp: 1, tokensDown: 2 });

			await recordPhaseTranscriptUsage(orm, 1, 0, [cached("msg_a", 500, 9000)]);

			expect(await rows()).toMatchObject([
				{
					tokensUp: 21,
					tokensDown: 102,
					cacheWriteTokens: null,
					cacheReadTokens: null,
				},
			]);
		});

		it("records onto a phase that only had active time", async () => {
			await recordPhaseActiveMs(orm, 1, 0, 1000);

			await recordPhaseTranscriptUsage(orm, 1, 0, [cached("msg_a", 500, 9000)]);

			expect(await rows()).toMatchObject([
				{ activeMs: 1000, cacheWriteTokens: 500, cacheReadTokens: 9000 },
			]);
		});
	});

	describe("cost", () => {
		const priced = (messageId: string, model: string) => ({
			messageId,
			inputTokens: 1000,
			outputTokens: 1000,
			cacheReadTokens: 0,
			model,
		});

		it("prices each response by its own model and adds across calls", async () => {
			await recordPhaseTranscriptUsage(orm, 1, 0, [
				priced("a", "claude-opus-5-6"),
				priced("b", "claude-sonnet-5-6"),
			]);
			const [first] = await rows();
			expect(first?.costUsd).toBeCloseTo(0.024 + 0.012, 10);

			await recordPhaseTranscriptUsage(orm, 1, 0, [
				priced("b", "claude-sonnet-5-6"),
				priced("c", "gpt-6.1-sol"),
			]);
			const [second] = await rows();
			expect(second?.costUsd).toBeCloseTo(0.024 + 0.012 + 0.012, 10);
		});

		it("names an unpriced model once and keeps the cost null after it", async () => {
			const responses = [priced("a", "claude-opus-5-6"), priced("b", "gpt-99")];

			expect(
				await recordPhaseTranscriptUsage(orm, 1, 0, responses),
			).toMatchObject({ unpricedModels: ["gpt-99"] });
			expect(
				await recordPhaseTranscriptUsage(orm, 1, 0, responses),
			).toMatchObject({ unpricedModels: [] });

			await recordPhaseTranscriptUsage(orm, 1, 0, [
				priced("c", "claude-opus-5-6"),
			]);
			expect(await rows()).toMatchObject([{ costUsd: null }]);
		});

		it("keeps null on a phase recorded before costs were", async () => {
			await orm.insert(phaseUsage).values({
				itemId: 1,
				phaseIdx: 0,
				tokensUp: 1,
				cacheWriteTokens: 0,
				cacheReadTokens: 0,
			});

			await recordPhaseTranscriptUsage(orm, 1, 0, [
				priced("a", "claude-opus-5-6"),
			]);

			expect(await rows()).toMatchObject([{ costUsd: null }]);
		});

		it("ignores a synthetic response that used no tokens", async () => {
			await recordPhaseTranscriptUsage(orm, 1, 0, [
				priced("a", "claude-opus-5-6"),
				{ ...priced("b", "<synthetic>"), inputTokens: 0, outputTokens: 0 },
			]);

			const [row] = await rows();
			expect(row?.costUsd).toBeCloseTo(0.024, 10);
		});
	});

	it("returns a zero delta for an empty response list", async () => {
		expect(await recordPhaseTranscriptUsage(orm, 1, 0, [])).toEqual({
			tokensUp: 0,
			tokensDown: 0,
			unpricedModels: [],
		});
		expect(await rows()).toEqual([]);
	});
});
