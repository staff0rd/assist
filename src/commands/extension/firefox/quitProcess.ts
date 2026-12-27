import { setTimeout as sleep } from "node:timers/promises";
import { isPidAlive } from "../../sessions/daemon/readDaemonPidFile";
import { runWindowScript } from "../../sessions/web/browser/windowTiles/runWindowScript";
import { quitProcessJxa } from "./quitProcessJxa";
import { quitWindowsProcessPs1 } from "./quitWindowsProcessPs1";
import { firefoxProbe } from "./runningFirefoxPaths";

const QUIT_TIMEOUT_MS = 20_000;
const POLL_MS = 250;

// why: Windows itself gives a program up to 30s to close before the wait for it begins
const WINDOWS_TIMEOUT_MS = 70_000;

type QuitProbe = {
	run: typeof firefoxProbe.run;
	runScript: typeof runWindowScript;
	kill: (pid: number) => void;
	isAlive: (pid: number) => boolean;
};

const quitProbe: QuitProbe = {
	run: firefoxProbe.run,
	runScript: runWindowScript,
	kill: (pid) => {
		process.kill(pid, "SIGTERM");
	},
	isAlive: (pid) => isPidAlive(pid),
};

async function askToQuit(
	host: string,
	pid: number,
	{ run, kill }: QuitProbe,
): Promise<void> {
	// why: Linux has no other way to ask; see quitsOnSignal for the versions that take it as a normal quit
	if (host === "linux") return kill(pid);
	await run("osascript", [
		"-l",
		"JavaScript",
		"-e",
		quitProcessJxa,
		String(pid),
	]);
}

/** Quits one Firefox process normally, resolving to whether it ended in time. `host` is the system it runs on. */
export async function quitProcess(
	host: string,
	pid: number,
	probe: QuitProbe = quitProbe,
): Promise<boolean> {
	if (host === "windows")
		return probe
			.runScript(
				quitWindowsProcessPs1(pid, QUIT_TIMEOUT_MS),
				WINDOWS_TIMEOUT_MS,
			)
			.then(
				(result) => result === "closed",
				() => false,
			);
	await askToQuit(host, pid, probe).catch(() => undefined);
	const deadline = Date.now() + QUIT_TIMEOUT_MS;
	while (probe.isAlive(pid)) {
		if (Date.now() >= deadline) return false;
		await sleep(POLL_MS);
	}
	return true;
}
