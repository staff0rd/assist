import { execFile } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFirefoxProfile } from "./createFirefoxProfile";

vi.mock("node:child_process", () => ({ execFile: vi.fn() }));

function exits(error: Error | null): void {
	vi.mocked(execFile).mockImplementation(((
		_command: string,
		_args: string[],
		_options: unknown,
		done: (error: Error | null) => void,
	) => done(error)) as never);
}

describe("createFirefoxProfile", () => {
	afterEach(() => vi.resetAllMocks());

	it("creates it with the Windows Firefox from WSL and waits for that to finish", async () => {
		exits(null);
		const path = String.raw`C:\firefox.exe`;
		expect(await createFirefoxProfile("wsl", path, "agent")).toBeUndefined();
		const [command, args] = vi.mocked(execFile).mock.calls[0];
		expect(command).toBe("powershell.exe");
		expect(args?.at(-1)).toContain(
			String.raw`Start-Process -FilePath 'C:\firefox.exe' -ArgumentList '-CreateProfile','agent' -PassThru`,
		);
		expect(args?.at(-1)).toContain("WaitForExit");
	});

	it("runs the program at the path elsewhere", async () => {
		exits(null);
		await createFirefoxProfile("macos", "/opt/firefox", "agent");
		expect(vi.mocked(execFile).mock.calls[0].slice(0, 2)).toEqual([
			"/opt/firefox",
			["-CreateProfile", "agent"],
		]);
	});

	it("says why it could not be created", async () => {
		exits(new Error("exit 1"));
		expect(await createFirefoxProfile("linux", "/opt/firefox", "a")).toBe(
			"exit 1",
		);
	});
});
