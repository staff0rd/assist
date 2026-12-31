import { describe, expect, it } from "vitest";
import { transcriptUsage } from "./transcriptUsage";

const assistant = (id: string, usage: Record<string, number>): string =>
	JSON.stringify({ type: "assistant", message: { id, usage } });

const response = (
	messageId: string,
	inputTokens: number,
	outputTokens: number,
) => ({
	messageId,
	inputTokens,
	outputTokens,
	cacheCreationTokens: 0,
	cacheReadTokens: 0,
	fast: false,
});

describe("transcriptUsage", () => {
	it("sums output/input tokens per assistant response", () => {
		const lines = [
			assistant("msg_a", { input_tokens: 100, output_tokens: 20 }),
			assistant("msg_b", { input_tokens: 50, output_tokens: 10 }),
		];

		expect(transcriptUsage(lines)).toEqual([
			response("msg_a", 100, 20),
			response("msg_b", 50, 10),
		]);
	});

	it("dedups repeated lines for the same message.id", () => {
		const line = assistant("msg_a", { input_tokens: 100, output_tokens: 20 });

		expect(transcriptUsage([line, line, line])).toEqual([
			response("msg_a", 100, 20),
		]);
	});

	it("carries cache creation and cache read tokens alongside input", () => {
		const line = assistant("msg_a", {
			input_tokens: 100,
			output_tokens: 20,
			cache_creation_input_tokens: 9000,
			cache_read_input_tokens: 8000,
		});

		expect(transcriptUsage([line])).toEqual([
			{
				messageId: "msg_a",
				inputTokens: 100,
				outputTokens: 20,
				cacheCreationTokens: 9000,
				cacheReadTokens: 8000,
				fast: false,
			},
		]);
	});

	it("carries the model, 1-hour cache writes and fast mode", () => {
		const line = JSON.stringify({
			type: "assistant",
			message: {
				id: "msg_a",
				model: "claude-opus-5-6",
				usage: {
					cache_creation_input_tokens: 900,
					cache_creation: {
						ephemeral_5m_input_tokens: 200,
						ephemeral_1h_input_tokens: 700,
					},
					speed: "fast",
				},
			},
		});

		expect(transcriptUsage([line])).toMatchObject([
			{
				model: "claude-opus-5-6",
				cacheCreationTokens: 900,
				cacheCreation1hTokens: 700,
				fast: true,
			},
		]);
	});

	it("records the entry timestamp in epoch ms", () => {
		const line = JSON.stringify({
			type: "assistant",
			timestamp: "2026-11-30T01:00:00.000Z",
			message: { id: "msg_a", usage: { input_tokens: 1, output_tokens: 1 } },
		});

		expect(transcriptUsage([line])[0].timestampMs).toBe(
			Date.parse("2026-11-30T01:00:00.000Z"),
		);
	});

	it("skips user lines, blank lines, and malformed JSON", () => {
		const lines = [
			"",
			"   ",
			"{ not json",
			JSON.stringify({ type: "user", message: { content: "hi" } }),
			assistant("msg_a", { input_tokens: 5, output_tokens: 1 }),
		];

		expect(transcriptUsage(lines)).toEqual([response("msg_a", 5, 1)]);
	});

	it("skips assistant lines with no message.id or usage", () => {
		const lines = [
			JSON.stringify({ type: "assistant", message: { usage: {} } }),
			JSON.stringify({ type: "assistant", message: { id: "msg_a" } }),
		];

		expect(transcriptUsage(lines)).toEqual([]);
	});

	it("defaults missing token counts to zero", () => {
		expect(transcriptUsage([assistant("msg_a", {})])).toEqual([
			response("msg_a", 0, 0),
		]);
	});
});
