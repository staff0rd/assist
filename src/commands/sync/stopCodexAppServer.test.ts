import type { ChildProcess } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { killTree } from "../sessions/daemon/killTree";
import { stopCodexAppServer } from "./stopCodexAppServer";

vi.mock("../sessions/daemon/killTree", () => ({ killTree: vi.fn() }));

describe("stopCodexAppServer", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.mocked(killTree).mockClear();
	});

	it("kills the whole tree on Windows", () => {
		vi.stubGlobal("process", { ...process, platform: "win32" });
		const kill = vi.fn();
		stopCodexAppServer({ pid: 42, kill } as unknown as ChildProcess);
		expect(killTree).toHaveBeenCalledExactlyOnceWith(42);
		expect(kill).not.toHaveBeenCalled();
	});

	it("signals codex itself on POSIX", () => {
		vi.stubGlobal("process", { ...process, platform: "linux" });
		const kill = vi.fn();
		stopCodexAppServer({ pid: 42, kill } as unknown as ChildProcess);
		expect(kill).toHaveBeenCalledOnce();
		expect(killTree).not.toHaveBeenCalled();
	});
});
