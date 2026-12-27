import { setTimeout as sleep } from "node:timers/promises";
import { isPidAlive } from "../../sessions/daemon/readDaemonPidFile";
import { quitProcessJxa } from "./quitProcessJxa";
import { firefoxProbe } from "./runningFirefoxPaths";

const QUIT_TIMEOUT_MS = 20_000;
const POLL_MS = 250;

/** Quits one macOS app process normally, resolving to whether it ended in time. */
export async function quitProcess(
	pid: number,
	run = firefoxProbe.run,
	isAlive = isPidAlive,
): Promise<boolean> {
	await run("osascript", [
		"-l",
		"JavaScript",
		"-e",
		quitProcessJxa,
		String(pid),
	]).catch(() => undefined);
	const deadline = Date.now() + QUIT_TIMEOUT_MS;
	while (isAlive(pid)) {
		if (Date.now() >= deadline) return false;
		await sleep(POLL_MS);
	}
	return true;
}
