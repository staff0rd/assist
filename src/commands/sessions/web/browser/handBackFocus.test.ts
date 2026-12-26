import type { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { describe, expect, it, vi } from "vitest";
import { handBackFocus } from "./handBackFocus";

function fakeWatcher() {
	const watcher = Object.assign(new EventEmitter(), {
		stdout: new EventEmitter(),
		stderr: new EventEmitter(),
		kill: vi.fn(),
	});
	const start = vi.fn(() => watcher);
	return { watcher, start: start as unknown as typeof spawn };
}

describe("handBackFocus", () => {
	it("resolves as soon as the watcher is ready, while it still runs", async () => {
		const { watcher, start } = fakeWatcher();
		const ready = handBackFocus(start);
		watcher.stdout.emit("data", Buffer.from("ready\n"));
		await expect(ready).resolves.toBeUndefined();
		expect(start).toHaveBeenCalledWith("osascript", [
			"-l",
			"JavaScript",
			"-e",
			expect.stringContaining("_SLPSSetFrontProcessWithOptions"),
		]);
		expect(watcher.kill).not.toHaveBeenCalled();
	});

	it("rejects with what osascript printed when it ends before it is ready", async () => {
		const { watcher, start } = fakeWatcher();
		const ready = handBackFocus(start);
		watcher.stderr.emit("data", Buffer.from("execution error\n"));
		watcher.emit("close");
		await expect(ready).rejects.toThrow("execution error");
	});

	it("rejects when osascript cannot start", async () => {
		const { watcher, start } = fakeWatcher();
		const ready = handBackFocus(start);
		watcher.emit("error", new Error("spawn osascript ENOENT"));
		await expect(ready).rejects.toThrow("ENOENT");
	});

	it("stops a watcher that never gets ready", async () => {
		const { watcher, start } = fakeWatcher();
		await expect(handBackFocus(start, 5)).rejects.toThrow("gave no answer");
		expect(watcher.kill).toHaveBeenCalled();
	});
});
