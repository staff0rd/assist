import { basename, join } from "node:path";
import { firefoxProbe, type FirefoxProbe } from "./runningFirefoxPaths";

/** A process id, or `unknown` where a profile's own process can't be told from another's. */
export type ProfileProcess = number | "none" | "unknown";

async function lockHolders(
	run: FirefoxProbe["run"],
	profileDir: string,
): Promise<number[]> {
	try {
		const pids = await run("lsof", [
			"-t",
			"--",
			join(profileDir, ".parentlock"),
		]);
		return pids.split(/\s+/).filter(Boolean).map(Number);
	} catch (error) {
		// why: lsof exits 1 when nothing has the file open; anything else means it could not look
		if ((error as { code?: unknown }).code === 1) return [];
		throw error;
	}
}

/** The Firefox process that has a profile open, found by the profile's lock, as several profiles can run on one Firefox program. */
export async function profileProcess(
	platform: string,
	profileDir: string,
	run: FirefoxProbe["run"] = firefoxProbe.run,
): Promise<ProfileProcess> {
	if (platform !== "macos") return "unknown";
	try {
		const [pid, ...others] = await lockHolders(run, profileDir);
		if (pid === undefined) return "none";
		if (others.length > 0) return "unknown";
		const program = await run("ps", ["-p", String(pid), "-o", "comm="]);
		return basename(program.trim()) === "firefox" ? pid : "unknown";
	} catch {
		return "unknown";
	}
}
