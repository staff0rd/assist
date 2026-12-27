import { isPidAlive } from "../../sessions/daemon/readDaemonPidFile";
import { firefoxProbe } from "./runningFirefoxPaths";

/** Whether a Linux or macOS process is still running. One that has exited but that its parent has not reaped is not, though it can still be signalled. */
export async function hasNotExited(
	pid: number,
	run = firefoxProbe.run,
): Promise<boolean> {
	if (!isPidAlive(pid)) return false;
	try {
		const state = await run("ps", ["-p", String(pid), "-o", "stat="]);
		// why: Linux adds an "l" while other threads of the process are still running
		return !/^Z[^l]*$/.test(state.trim());
	} catch {
		return true;
	}
}
