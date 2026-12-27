import { join, win32 } from "node:path";
import { runWindowScript } from "../../sessions/web/browser/windowTiles/runWindowScript";
import { type LockHolder, linuxLockHolders } from "./linuxLockHolders";
import { quitsOnSignal } from "./quitsOnSignal";
import { firefoxProbe } from "./runningFirefoxPaths";
import { windowsLockHoldersPs1 } from "./windowsLockHoldersPs1";

export const lockProbe = {
	run: firefoxProbe.run,
	runScript: runWindowScript,
	onLinux: linuxLockHolders,
	quitsOnSignal,
};

export type LockProbe = typeof lockProbe;

// why: PowerShell compiles the script each time, which is slow on its first run
const SCRIPT_TIMEOUT_MS = 20_000;

async function onMac(
	{ run }: LockProbe,
	profileDir: string,
): Promise<LockHolder[]> {
	let pids: string[];
	try {
		const output = await run("lsof", [
			"-t",
			"--",
			join(profileDir, ".parentlock"),
		]);
		pids = output.split(/\s+/).filter(Boolean);
	} catch (error) {
		// why: lsof exits 1 when nothing has the file open; anything else means it could not look
		if ((error as { code?: unknown }).code === 1) return [];
		throw error;
	}
	return Promise.all(
		pids.map(async (pid) => ({
			pid: Number(pid),
			program: (await run("ps", ["-p", pid, "-o", "comm="])).trim(),
		})),
	);
}

async function onWindows(
	{ run, runScript }: LockProbe,
	profileDir: string,
): Promise<LockHolder[]> {
	const dir = profileDir.startsWith("/")
		? (await run("wslpath", ["-w", profileDir])).trim()
		: profileDir;
	const output = await runScript(
		windowsLockHoldersPs1(win32.join(dir, "parent.lock")),
		SCRIPT_TIMEOUT_MS,
	);
	return output
		.split(/\r?\n/)
		.filter(Boolean)
		.map((line) => {
			const [pid, ...program] = line.trim().split(" ");
			return { pid: Number(pid), program: program.join(" ") };
		});
}

/** The processes that have a profile's lock file open, which Firefox keeps open for as long as it uses the profile. Rejects when it can't look. */
export async function lockHolders(
	host: string,
	profileDir: string,
	probe: LockProbe,
): Promise<LockHolder[]> {
	switch (host) {
		case "macos":
			return onMac(probe, profileDir);
		case "windows":
			return onWindows(probe, profileDir);
		case "linux":
			return probe.onLinux(join(profileDir, ".parentlock"));
		default:
			throw new Error(`can't look up a profile's process on ${host}`);
	}
}
