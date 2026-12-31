import { beforeEach, describe, expect, it, vi } from "vitest";

const persistPhaseTokens = vi.fn();
const persistWindowTokens = vi.fn();
const readSessionResponses = vi.fn();

vi.mock("./persistPhaseTokens", () => ({
	persistPhaseTokens: (...args: unknown[]) => persistPhaseTokens(...args),
}));

vi.mock("./persistWindowTokens", () => ({
	persistWindowTokens: (...args: unknown[]) => persistWindowTokens(...args),
}));

vi.mock("./flushPhaseActiveMs", () => ({ flushPhaseActiveMs: vi.fn() }));

vi.mock("./readSessionResponses", () => ({
	readSessionResponses: (...args: unknown[]) => readSessionResponses(...args),
}));

import { makeSession } from "../../../test/mothers/makeSession";
import { recordSessionUsage } from "./recordSessionUsage";

const windows = [{ window: "seven_day" as const, resetsAt: 900 }];
const responses = [{ messageId: "m1", inputTokens: 1, outputTokens: 1 }];

beforeEach(() => {
	vi.clearAllMocks();
	readSessionResponses.mockResolvedValue(responses);
});

describe("recordSessionUsage", () => {
	it("credits the usage windows for an interactive session", async () => {
		const session = makeSession({ id: "s1", claudeSessionId: "c1" });

		recordSessionUsage([session], "c1", "/t.jsonl", 30, windows);

		expect(persistPhaseTokens).not.toHaveBeenCalled();
		expect(persistWindowTokens).toHaveBeenCalledWith(
			expect.any(Function),
			windows,
		);
		const load = persistWindowTokens.mock.calls[0][0] as () => Promise<unknown>;
		await expect(load()).resolves.toBe(responses);
		expect(readSessionResponses).toHaveBeenCalledWith("/t.jsonl");
	});

	it("reads the transcript once for both phase and window accounting", async () => {
		const session = makeSession({
			id: "s1",
			claudeSessionId: "c1",
			status: "running",
			runningSince: 1000,
			activity: { kind: "backlog", startedAt: 1000, itemId: 7, phase: 2 },
		});

		recordSessionUsage([session], "c1", "/t.jsonl", 30, windows);

		const phaseLoad = persistPhaseTokens.mock
			.calls[0][2] as () => Promise<unknown>;
		const windowLoad = persistWindowTokens.mock
			.calls[0][0] as () => Promise<unknown>;
		await phaseLoad();
		await windowLoad();
		expect(readSessionResponses).toHaveBeenCalledTimes(1);
	});

	it("skips token crediting without a transcript", () => {
		const session = makeSession({ id: "s1", claudeSessionId: "c1" });

		recordSessionUsage([session], "c1", undefined, 30, windows);

		expect(persistWindowTokens).not.toHaveBeenCalled();
	});
});
