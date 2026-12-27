import { describe, expect, it } from "vitest";
import { runScript } from "./runScript";

const run = (script: string, timeout = 5_000) =>
	runScript(process.execPath, ["-e", script], timeout);

const failureOf = (script: string, timeout?: number) =>
	run(script, timeout).then(
		() => "no failure",
		(error: Error) => error.message,
	);

describe("runScript", () => {
	it("gives what the script printed", async () => {
		await expect(run("console.log('done')")).resolves.toBe("done");
	});

	it("says that a script took too long, without repeating it", async () => {
		const failure = await failureOf("setTimeout(() => {}, 60_000)", 200);
		expect(failure).toContain("gave no answer within 0.2s");
		expect(failure).not.toContain("setTimeout");
	});

	it("gives the last line of what went wrong", async () => {
		const failure = await failureOf(
			String.raw`console.error('first\nno such window'); process.exit(1)`,
		);
		expect(failure).toMatch(/: no such window$/);
	});

	it("gives the exit code of a script that says nothing", async () => {
		const failure = await failureOf("process.exit(3)");
		expect(failure).toMatch(/failed with 3$/);
		expect(failure).not.toContain("process.exit");
	});
});
