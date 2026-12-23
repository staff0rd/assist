import { execFile } from "node:child_process";
import { promisify } from "node:util";

type Run = (command: string, args: string[]) => Promise<string>;

const TIMEOUT_MS = 3_000;

async function run(command: string, args: string[]): Promise<string> {
	const { stdout } = await promisify(execFile)(command, args, {
		timeout: TIMEOUT_MS,
		windowsHide: true,
	});
	return stdout;
}

async function onWindows(
	exec: Run,
	tasklist: string,
): Promise<boolean | undefined> {
	try {
		return /firefox\.exe/i.test(
			await exec(tasklist, ["/FI", "IMAGENAME eq firefox.exe", "/NH"]),
		);
	} catch {
		return undefined;
	}
}

async function onUnix(exec: Run): Promise<boolean | undefined> {
	try {
		return Boolean((await exec("pgrep", ["-x", "firefox.*"])).trim());
	} catch (error) {
		// why: pgrep exits 1 when nothing matches; anything else means it could not look
		return (error as { code?: unknown }).code === 1 ? false : undefined;
	}
}

/** Whether Firefox is running, or undefined when that can't be determined. */
export async function isFirefoxRunning(
	platform: string,
	exec: Run = run,
): Promise<boolean | undefined> {
	switch (platform) {
		case "windows":
			return onWindows(exec, "tasklist");
		case "wsl":
			return (await onUnix(exec)) || onWindows(exec, "tasklist.exe");
		case "macos":
		case "linux":
			return onUnix(exec);
		default:
			return undefined;
	}
}
