import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { advise } from "./advise";

function makeRepo(config: string): string {
	const dir = mkdtempSync(join(tmpdir(), "advise-"));
	writeFileSync(join(dir, "assist.yml"), config);
	return dir;
}

function stdinReturning(value: object): () => Promise<string> {
	return () => Promise.resolve(JSON.stringify(value));
}

describe("advise", () => {
	let logSpy: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		logSpy.mockRestore();
	});

	it("prints the composed markdown for the cwd", async () => {
		const output = await advise({
			cwdFallback: makeRepo("notify:\n  enabled: false\n"),
		});

		expect(output).toContain("## Writing markdown");
		expect(logSpy).toHaveBeenCalledWith(output);
	});

	it("emits SessionStart hook JSON carrying the advice as additionalContext", async () => {
		const dir = makeRepo("notify:\n  enabled: false\n");

		const output = await advise({
			hook: true,
			stdin: stdinReturning({ cwd: dir }),
		});

		const parsed = JSON.parse(output);
		expect(parsed.hookSpecificOutput.hookEventName).toBe("SessionStart");
		expect(parsed.hookSpecificOutput.additionalContext).toContain(
			"## Writing markdown",
		);
	});

	it("emits only the numbered part, and nothing past the last one", async () => {
		const extra = Array.from(
			{ length: 300 },
			(_, i) => `    line ${i} ${"x".repeat(40)}`,
		);
		const dir = makeRepo(`advice:\n  extra: |\n${extra.join("\n")}\n`);
		const emit = (part: number) =>
			advise({ hook: true, part, stdin: stdinReturning({ cwd: dir }) });

		expect(
			JSON.parse(await emit(2)).hookSpecificOutput.additionalContext,
		).toContain("(composed by assist), part 2 of ");
		expect(await emit(8)).toBe("");
	});

	it("falls back to the given cwd when the hook payload is unusable", async () => {
		const output = await advise({
			hook: true,
			stdin: () => Promise.resolve("not json"),
			cwdFallback: makeRepo("notify:\n  enabled: false\n"),
		});

		expect(JSON.parse(output).hookSpecificOutput.additionalContext).toContain(
			"## Writing markdown",
		);
	});

	it("explains each fragment instead of composing when --explain is given", async () => {
		const output = await advise({
			explain: true,
			cwdFallback: makeRepo("notify:\n  enabled: false\n"),
		});

		expect(output).not.toContain("# Instructions for this repo");
		expect(output).toContain("show-links");
		expect(output).toContain("jira is not configured");
		expect(logSpy).toHaveBeenCalledWith(output);
	});
});
