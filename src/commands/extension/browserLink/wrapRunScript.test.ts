import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { wrapRunScript } from "./wrapRunScript";

function evaluate(code: string): Promise<unknown> {
	return (0, eval)(wrapRunScript(code, "uat.example.com"));
}

describe("wrapRunScript", () => {
	beforeEach(() => vi.stubGlobal("location", { host: "uat.example.com" }));
	afterEach(() => vi.unstubAllGlobals());

	it("does not run the script on another host", async () => {
		vi.stubGlobal("location", { host: "example.com" });
		await expect(evaluate('throw new Error("ran");')).resolves.toEqual({
			moved: true,
		});
	});

	it("returns the awaited return value serialised as JSON", async () => {
		await expect(
			evaluate("return await Promise.resolve({ a: 1 });"),
		).resolves.toEqual({ value: '{\n  "a": 1\n}' });
	});

	it("returns strings as-is and undefined by name", async () => {
		await expect(evaluate('return "hi";')).resolves.toEqual({ value: "hi" });
		await expect(evaluate("const x = 1;")).resolves.toEqual({
			value: "undefined",
		});
	});

	it("falls back to String for values JSON cannot hold", async () => {
		await expect(
			evaluate("const a = {}; a.self = a; return a;"),
		).resolves.toEqual({ value: "[object Object]" });
	});

	it("returns a thrown error with its stack", async () => {
		const result = (await evaluate('throw new Error("boom");')) as {
			error: string;
		};
		expect(result.error).toMatch(/^Error: boom\n/);
	});
});
