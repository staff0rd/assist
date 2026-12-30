import childProcess, { type ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import { syncBuiltinESMExports } from "node:module";
import { PassThrough } from "node:stream";
import { Codex } from "@openai/codex-sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hideCodexSdkConsole } from "./hideCodexSdkConsole";

const realSpawn = childProcess.spawn;
const realPlatform = process.platform;

function fakeCodex(): ChildProcess {
	const child = Object.assign(new EventEmitter(), {
		stdin: new PassThrough(),
		stdout: new PassThrough(),
		stderr: new PassThrough(),
		killed: false,
		kill: () => true,
	});
	child.stdout.on("end", () => child.emit("exit", 0, null));
	child.stdout.write('{"type":"thread.started","thread_id":"thread-1"}\n');
	child.stdout.end('{"type":"turn.completed","usage":{}}\n');
	return child as unknown as ChildProcess;
}

const stubSpawn = vi.fn((..._args: unknown[]) => fakeCodex());

function hideOn(platform: NodeJS.Platform) {
	Object.defineProperty(process, "platform", { value: platform });
	hideCodexSdkConsole();
}

async function runTwoTurns() {
	const thread = new Codex({ codexPathOverride: "codex.exe" }).startThread();
	await thread.run("first");
	await thread.run("second");
}

describe("hideCodexSdkConsole", () => {
	beforeEach(() => {
		stubSpawn.mockClear();
		childProcess.spawn = stubSpawn as unknown as typeof realSpawn;
		syncBuiltinESMExports();
	});

	afterEach(() => {
		Object.defineProperty(process, "platform", { value: realPlatform });
		childProcess.spawn = realSpawn;
		syncBuiltinESMExports();
	});

	it("hides the console of the SDK's first and resumed turns on Windows", async () => {
		hideOn("win32");
		await runTwoTurns();

		expect(stubSpawn).toHaveBeenCalledTimes(2);
		const [first, resumed] = stubSpawn.mock.calls;
		expect(first[1]).not.toContain("resume");
		expect(resumed[1]).toEqual(expect.arrayContaining(["resume", "thread-1"]));
		for (const [command, , options] of [first, resumed]) {
			expect(command).toBe("codex.exe");
			expect(options).toMatchObject({
				windowsHide: true,
				env: expect.any(Object),
			});
		}
	});

	it("passes every other spawn through unchanged", () => {
		hideOn("win32");
		const options = { cwd: "/repo" };
		childProcess.spawn("git", ["status"], options);
		childProcess.spawn("codex", ["exec", "hello"], options);
		childProcess.spawn("git", options);

		expect(stubSpawn.mock.calls.map((call) => call[1])).toEqual([
			["status"],
			["exec", "hello"],
			options,
		]);
		expect(stubSpawn.mock.calls[0][2]).toBe(options);
		expect(stubSpawn.mock.calls[1][2]).toBe(options);
	});

	it("wraps spawn only once", () => {
		hideOn("win32");
		const wrapped = childProcess.spawn;
		expect(wrapped).not.toBe(stubSpawn);
		hideCodexSdkConsole();
		expect(childProcess.spawn).toBe(wrapped);
	});

	it.each(["darwin", "linux"] as const)(
		"wraps nothing on %s",
		async (platform) => {
			hideOn(platform);
			expect(childProcess.spawn).toBe(stubSpawn);
			await runTwoTurns();
			for (const call of stubSpawn.mock.calls)
				expect(call[2]).not.toHaveProperty("windowsHide");
		},
	);
});
