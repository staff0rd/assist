import { spawn } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { spawnCodexAppServer } from "./spawnCodexAppServer";

vi.mock("node:child_process", () => ({ spawn: vi.fn() }));

describe("spawnCodexAppServer", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.mocked(spawn).mockClear();
	});

	it("starts codex through a hidden shell on Windows", () => {
		vi.stubGlobal("process", { ...process, platform: "win32" });
		spawnCodexAppServer(String.raw`C:\Users\me\.codex`);
		expect(spawn).toHaveBeenCalledExactlyOnceWith("codex app-server", {
			env: expect.objectContaining({
				CODEX_HOME: String.raw`C:\Users\me\.codex`,
			}),
			stdio: ["pipe", "pipe", "pipe"],
			shell: true,
			windowsHide: true,
		});
	});

	it("starts codex directly on POSIX", () => {
		vi.stubGlobal("process", { ...process, platform: "linux" });
		spawnCodexAppServer("/home/me/.codex");
		expect(spawn).toHaveBeenCalledExactlyOnceWith("codex", ["app-server"], {
			env: expect.objectContaining({ CODEX_HOME: "/home/me/.codex" }),
			stdio: ["pipe", "pipe", "pipe"],
		});
	});
});
