import { execFile } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startFirefox } from "./startFirefox";

vi.mock("node:child_process", () => ({ execFile: vi.fn(), spawn: vi.fn() }));

function answer(succeeds: (args: string[]) => boolean): void {
	vi.mocked(execFile).mockImplementation(((
		_command: string,
		args: string[],
		_options: unknown,
		done: (error: Error | null) => void,
	) => done(succeeds(args) ? null : new Error("not found"))) as never);
}

describe("startFirefox", () => {
	afterEach(() => vi.resetAllMocks());

	it.each(["wsl", "windows"])(
		"starts Windows Firefox from %s",
		async (platform) => {
			answer(() => true);
			expect(await startFirefox(platform)).toBe(true);
			expect(vi.mocked(execFile).mock.calls[0].slice(0, 2)).toEqual([
				"powershell.exe",
				expect.arrayContaining(["Start-Process firefox"]),
			]);
		},
	);

	it("falls back to release Firefox on macOS", async () => {
		answer((args) => args[1] === "Firefox");
		expect(await startFirefox("macos")).toBe(true);
		expect(execFile).toHaveBeenCalledTimes(2);
	});

	it("reports when Firefox can't be started", async () => {
		answer(() => false);
		expect(await startFirefox("wsl")).toBe(false);
		expect(await startFirefox("unknown")).toBe(false);
	});
});
