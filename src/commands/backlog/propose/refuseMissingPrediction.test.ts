import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { refuseMissingPrediction } from "./refuseMissingPrediction";

const mockConfig = vi.fn();
let root: string;

vi.mock("../../../shared/loadConfig", () => ({
	loadConfig: () => mockConfig(),
	getProjectRoot: () => root,
}));

const story = {
	name: "Gate cash",
	type: "story" as const,
	acceptanceCriteria: [],
	phases: [],
	manualChecks: [],
};

function useRegistry(registry: string | undefined) {
	mockConfig.mockReturnValue({
		backlog: registry ? { requirePrediction: { registry } } : undefined,
	});
}

function errorText() {
	return String(vi.mocked(console.error).mock.calls[0][0]);
}

describe("refuseMissingPrediction", () => {
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), "predictions-"));
		writeFileSync(
			join(root, "predictions.json"),
			JSON.stringify([
				{ id: "gate-recipe", model: "x" },
				{ id: "gate-cash" },
				{ id: "hauler-idle" },
				{ id: "mining-yield" },
			]),
		);
		process.exitCode = undefined;
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		process.exitCode = undefined;
	});

	it("does nothing when the registry is unset", () => {
		useRegistry(undefined);
		expect(refuseMissingPrediction(story)).toBe(false);
		expect(process.exitCode).toBeUndefined();
	});

	it("refuses a story with neither key, naming both keys and the registry", () => {
		useRegistry("predictions.json");
		expect(refuseMissingPrediction(story)).toBe(true);
		expect(process.exitCode).toBe(1);
		expect(errorText()).toContain('"prediction"');
		expect(errorText()).toContain('"noPrediction"');
		expect(errorText()).toContain("predictions.json");
	});

	it("refuses an unknown id and lists the nearest ids", () => {
		useRegistry("predictions.json");
		expect(refuseMissingPrediction({ ...story, prediction: "gate-cas" })).toBe(
			true,
		);
		expect(errorText()).toContain('"gate-cas" is not in predictions.json');
		expect(errorText()).toMatch(/Nearest ids: gate-cash, gate-recipe/);
	});

	it("accepts a known id", () => {
		useRegistry("predictions.json");
		expect(
			refuseMissingPrediction({ ...story, prediction: "gate-recipe" }),
		).toBe(false);
	});

	it("accepts a noPrediction reason", () => {
		useRegistry("predictions.json");
		expect(
			refuseMissingPrediction({ ...story, noPrediction: "Docs only" }),
		).toBe(false);
	});

	it("skips bugs", () => {
		useRegistry("predictions.json");
		expect(refuseMissingPrediction({ ...story, type: "bug" })).toBe(false);
	});

	it("refuses when the registry file is missing", () => {
		useRegistry("missing.json");
		expect(
			refuseMissingPrediction({ ...story, noPrediction: "Docs only" }),
		).toBe(true);
		expect(errorText()).toContain("cannot read the prediction registry");
	});

	it("refuses when the registry is not an array of ids", () => {
		writeFileSync(join(root, "bad.json"), JSON.stringify({ id: "x" }));
		useRegistry("bad.json");
		expect(refuseMissingPrediction({ ...story, prediction: "x" })).toBe(true);
		expect(errorText()).toContain(
			'array of objects that each have a string "id"',
		);
	});
});
