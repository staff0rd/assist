import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { quitProcess } from "../../../../extension/firefox/quitProcess";
import { startUnreapedChild } from "../../../../extension/firefox/startUnreapedChild";
import { isPidAlive } from "../../../daemon/readDaemonPidFile";
import { restartForUpdate } from "./restartForUpdate";
import type { UpdateAttempt, UpdateDeps } from "./types";

const profile = "assist-agent";
const version = "0.1444.0.2";

describe.skipIf(process.platform === "win32")("restartForUpdate", () => {
	let child: Awaited<ReturnType<typeof startUnreapedChild>>;

	beforeEach(async () => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		child = await startUnreapedChild();
	});
	afterEach(() => {
		child.stop();
		vi.restoreAllMocks();
	});

	it("starts the profile again when the old process is left as a zombie", async () => {
		const start = vi.fn(async () => undefined);
		const set = vi.fn<(attempt: UpdateAttempt) => void>();
		const undoMarks = vi.fn(async () => undefined);
		const deps = {
			agent: { link: () => ({ version }) },
			attempts: { set },
			firefox: {
				processOf: async () => child.pid,
				quit: (pid: number) => quitProcess("linux", pid),
				start,
			},
		} as unknown as UpdateDeps;

		await restartForUpdate(
			deps,
			{
				profile,
				version,
				state: "restarting",
				at: Date.now(),
				port: 3100,
				browser: { id: "ab12cd", name: "Firefox 163.0" },
				pid: child.pid,
				code: "code",
				windows: 0,
			},
			undoMarks,
		);

		expect(isPidAlive(child.pid)).toBe(true);
		expect(start).toHaveBeenCalledExactlyOnceWith(profile);
		expect(undoMarks).not.toHaveBeenCalled();
		expect(set.mock.lastCall?.[0]).toMatchObject({ state: "done" });
	});
});
