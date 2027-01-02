import { execFile, spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startFirefox } from "./startFirefox";

vi.mock("node:child_process", () => ({ execFile: vi.fn(), spawn: vi.fn() }));

function powershellAnswers(error: Error | null): void {
	vi.mocked(execFile).mockImplementation(((
		_command: string,
		_args: string[],
		_options: unknown,
		done: (error: Error | null) => void,
	) => done(error)) as never);
}

function spawnEmits(event: "spawn" | "error"): void {
	vi.mocked(spawn).mockImplementation((() => {
		const child = Object.assign(new EventEmitter(), { unref: vi.fn() });
		queueMicrotask(() => child.emit(event, new Error("failed")));
		return child;
	}) as never);
}

describe("startFirefox", () => {
	afterEach(() => vi.resetAllMocks());

	it.each(["wsl", "windows"])(
		"starts the Windows Firefox at the path from %s",
		async (platform) => {
			powershellAnswers(null);
			expect(
				await startFirefox(platform, String.raw`C:\It's\firefox.exe`, [
					"-P",
					"agent",
				]),
			).toBeUndefined();
			expect(vi.mocked(execFile).mock.calls[0].slice(0, 2)).toEqual([
				"powershell.exe",
				expect.arrayContaining([
					expect.stringContaining(
						String.raw`Start-Process -FilePath 'C:\It''s\firefox.exe' -ArgumentList '-P','agent'`,
					),
				]),
			]);
		},
	);

	it.each(["macos", "linux", "wsl"])(
		"runs the program at the path on %s",
		async (platform) => {
			spawnEmits("spawn");
			expect(
				await startFirefox(platform, "/opt/firefox/firefox", ["-P"]),
			).toBeUndefined();
			expect(spawn).toHaveBeenCalledWith(
				"/opt/firefox/firefox",
				["-P"],
				expect.anything(),
			);
		},
	);

	it("says why and tries no other install when the path can't be started", async () => {
		powershellAnswers(new Error("not found"));
		spawnEmits("error");
		expect(await startFirefox("wsl", String.raw`C:\firefox.exe`, [])).toBe(
			"not found",
		);
		expect(await startFirefox("macos", "/opt/firefox", [])).toBe("failed");
		expect(execFile).toHaveBeenCalledOnce();
		expect(spawn).toHaveBeenCalledOnce();
	});
});
