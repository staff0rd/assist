import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStepAgent } from "./createStepAgent";
import { runCodexStepAgent } from "./runCodexStepAgent";
import { runStepAgent } from "./runStepAgent";

const state = vi.hoisted(() => ({ engine: "claude" }));

vi.mock("../../../../shared/loadConfig", () => ({
	loadConfig: () => ({ harness: { engine: state.engine } }),
}));
vi.mock("../../../../lib/isCodex", () => ({ isCodex: () => false }));
vi.mock("./runStepAgent", () => ({ runStepAgent: vi.fn() }));
vi.mock("./runCodexStepAgent", () => ({ runCodexStepAgent: vi.fn() }));

describe("createStepAgent", () => {
	const saved = process.env.ASSIST_HARNESS;
	beforeEach(() => {
		delete process.env.ASSIST_HARNESS;
		state.engine = "claude";
	});
	afterEach(() => {
		if (saved === undefined) delete process.env.ASSIST_HARNESS;
		else process.env.ASSIST_HARNESS = saved;
	});

	it("drives steps with Codex when the session declares a Codex harness", () => {
		process.env.ASSIST_HARNESS = "codex-sdk";
		expect(createStepAgent()).toBe(runCodexStepAgent);
	});

	it("prefers the session's harness over harness.engine", () => {
		process.env.ASSIST_HARNESS = "codex";
		state.engine = "claude";
		expect(createStepAgent()).toBe(runCodexStepAgent);
	});

	it("falls back to harness.engine outside a session", () => {
		state.engine = "codex";
		expect(createStepAgent()).toBe(runCodexStepAgent);
		state.engine = "claude-sdk";
		expect(createStepAgent()).toBe(runStepAgent);
	});

	it("refuses a harness with no step driver rather than using Claude", () => {
		process.env.ASSIST_HARNESS = "pi";
		expect(() => createStepAgent()).toThrow(/has no step driver/);
	});
});
