import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { daemonPaths } from "./daemonPaths";
import { readDaemonPidFile } from "./readDaemonPidFile";
import { windowOwners } from "./windowOwners";

vi.mock("./readDaemonPidFile", () => ({ readDaemonPidFile: vi.fn() }));

/** Starts a daemon that restores sessions, given as their old and new ids. */
function startDaemon(pid: number, ids: [string, string][] = []): void {
	vi.mocked(readDaemonPidFile).mockReturnValue(pid);
	windowOwners.restore(new Map(ids), pid);
}

describe("windowOwners", () => {
	beforeEach(() => {
		mkdirSync(daemonPaths.dir, { recursive: true });
		rmSync(join(daemonPaths.dir, "window-owners.json"), { force: true });
	});

	it("keeps a session's owner through daemon restarts that change its id", () => {
		startDaemon(70);
		expect(windowOwners.of("5")).toBe("70-5");
		startDaemon(80, [["5", "2"]]);
		expect(windowOwners.of("2")).toBe("70-5");
		startDaemon(90, [["2", "1"]]);
		expect(windowOwners.of("1")).toBe("70-5");
		expect(windowOwners.sessionId("70-5")).toBe("1");
	});

	it("never gives a new session an earlier one's owner", () => {
		startDaemon(70);
		startDaemon(80, [["5", "1"]]);
		expect(windowOwners.of("5")).toBe("80-5");
		expect(windowOwners.sessionId("80-5")).toBe("5");
	});

	it("ignores owners kept for a daemon that is no longer the running one", () => {
		startDaemon(70);
		startDaemon(80, [["5", "1"]]);
		vi.mocked(readDaemonPidFile).mockReturnValue(90);
		expect(windowOwners.of("1")).toBe("90-1");
	});

	it("names sessions apart from any daemon's when none is running", () => {
		vi.mocked(readDaemonPidFile).mockReturnValue(undefined);
		expect(windowOwners.of("1")).toBe("no-daemon-1");
	});
});
