import { readdir, readlink, realpath } from "node:fs/promises";
import { join } from "node:path";

export type LockHolder = { pid: number; program: string };

async function openFiles(process: string): Promise<string[]> {
	const dir = join(process, "fd");
	return Promise.all(
		(await readdir(dir)).map((fd) => readlink(join(dir, fd)).catch(() => "")),
	);
}

/** The processes that have a file open. Skips any that this user may not look into, such as Firefox's own sandboxed ones. */
export async function linuxLockHolders(
	file: string,
	procDir = "/proc",
): Promise<LockHolder[]> {
	const lock = await realpath(file);
	const pids = (await readdir(procDir)).filter((name) => /^\d+$/.test(name));
	const holders = await Promise.all(
		pids.map(async (pid) => {
			const process = join(procDir, pid);
			try {
				// why: Linux marks a program whose file was replaced by an update
				const program = (await readlink(join(process, "exe"))).replace(
					/ \(deleted\)$/,
					"",
				);
				return (await openFiles(process)).includes(lock)
					? [{ pid: Number(pid), program }]
					: [];
			} catch {
				return [];
			}
		}),
	);
	return holders.flat();
}
