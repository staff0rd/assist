import { Command } from "commander";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { draftFeature } from "../shared/harnessAdapters/harnessFeatures";

vi.mock("./backlog/launchMode", () => ({
	launchMode: vi.fn(),
}));

vi.mock("./backlog/resolveHarness", () => ({
	resolveHarness: vi.fn((value?: string) => value ?? "codex"),
}));

vi.mock("./backlog/resolveModel", () => ({
	resolveModel: vi.fn((value?: string | false) => value || undefined),
}));

vi.mock("./launchInRepo", () => ({ launchInRepo: vi.fn() }));

import { launchInRepo } from "./launchInRepo";
import { launchMode } from "./backlog/launchMode";
import { resolveModel } from "./backlog/resolveModel";
import { resolveHarness } from "./backlog/resolveHarness";
import { registerDescriptionLaunch } from "./registerDescriptionLaunch";

async function parse(name: "draft" | "bug", args: string[]): Promise<void> {
	const program = new Command();
	registerDescriptionLaunch(program, name, name, "", draftFeature, "");
	await program.parseAsync(["node", "assist", name, ...args]);
}

describe("registerDescriptionLaunch", () => {
	beforeEach(() => vi.clearAllMocks());

	it.each(["draft", "bug"] as const)(
		"resolves the %s type's default harness when --harness is omitted",
		async (name) => {
			await parse(name, ["a thing"]);

			expect(resolveHarness).toHaveBeenCalledWith(undefined, name);
			expect(launchMode).toHaveBeenCalledWith(
				name,
				expect.objectContaining({ harness: "codex", description: "a thing" }),
			);
		},
	);

	it.each(["draft", "bug"] as const)(
		"launches %s here, not through the daemon, without --repo",
		async (name) => {
			await parse(name, ["-"]);

			expect(launchInRepo).not.toHaveBeenCalled();
			expect(launchMode).toHaveBeenCalledWith(
				name,
				expect.objectContaining({ description: "-" }),
			);
		},
	);

	it("hands off with only the flags given when --repo is passed", async () => {
		await parse("bug", ["--repo", "assist", "a thing"]);

		expect(launchMode).not.toHaveBeenCalled();
		expect(resolveHarness).not.toHaveBeenCalled();
		expect(launchInRepo).toHaveBeenCalledWith("bug", {
			repo: "assist",
			description: "a thing",
			harness: undefined,
			model: undefined,
			confirmed: undefined,
		});
	});

	it.each(["draft", "bug"] as const)(
		"states the prompt limit in the %s --repo help",
		(name) => {
			const program = new Command();
			registerDescriptionLaunch(program, name, name, "", draftFeature, "");

			const repo = program.commands[0].options.find((o) => o.long === "--repo");

			expect(repo?.description).toContain("at most 1000 characters");
		},
	);

	it("passes an explicit --harness through", async () => {
		await parse("draft", ["--harness", "pi"]);

		expect(resolveHarness).toHaveBeenCalledWith("pi", "draft");
		expect(launchMode).toHaveBeenCalledWith(
			"draft",
			expect.objectContaining({ harness: "pi" }),
		);
	});

	it("resolves the type's model for the resolved harness", async () => {
		await parse("bug", ["--model", "opus"]);

		expect(resolveModel).toHaveBeenCalledWith("opus", "bug", "codex");
		expect(launchMode).toHaveBeenCalledWith(
			"bug",
			expect.objectContaining({ model: "opus" }),
		);
	});

	it("passes --no-model through as no model", async () => {
		await parse("draft", ["--no-model"]);

		expect(resolveModel).toHaveBeenCalledWith(false, "draft", "codex");
	});

	it("leaves the model unset when neither flag is given", async () => {
		await parse("draft", []);

		expect(resolveModel).toHaveBeenCalledWith(undefined, "draft", "codex");
	});
});
