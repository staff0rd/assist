import { basename } from "node:path";
import { type LockProbe, lockHolders, lockProbe } from "./lockHolders";

/** A process id, `unknown` where a profile's own process can't be told from another's, or `unquittable` where it can but this Firefox can't be quit normally. */
export type ProfileProcess = number | "none" | "unknown" | "unquittable";

/** The Firefox process that has a profile open, found by the profile's lock, as several profiles can run on one Firefox program. `host` is the system that Firefox runs on. */
export async function profileProcess(
	host: string,
	profileDir: string,
	probe: LockProbe = lockProbe,
): Promise<ProfileProcess> {
	try {
		const [holder, ...others] = await lockHolders(host, profileDir, probe);
		if (!holder) return "none";
		if (others.length > 0 || !Number.isInteger(holder.pid)) return "unknown";
		// why: some Linux packages name the program for its channel, such as firefox-esr
		if (!/^firefox(-.+)?$/.test(basename(holder.program))) return "unknown";
		if (host === "linux" && !(await probe.quitsOnSignal(holder.program)))
			return "unquittable";
		return holder.pid;
	} catch {
		return "unknown";
	}
}
