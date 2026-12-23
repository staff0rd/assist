import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { isWindowsFirefox } from "./isWindowsFirefox";

const LAUNCH_TIMEOUT_MS = 15_000;

async function startOnWindows(path: string): Promise<void> {
	// why: PowerShell also ends a quoted string at a curly single quote
	const quoted = `'${path.replace(/['‘’‚‛]/g, "$&$&")}'`;
	await promisify(execFile)(
		"powershell.exe",
		[
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			`$ErrorActionPreference = 'Stop'; Start-Process -FilePath ${quoted}`,
		],
		{ timeout: LAUNCH_TIMEOUT_MS, windowsHide: true },
	);
}

function spawnDetached(path: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const child = spawn(path, [], { detached: true, stdio: "ignore" });
		child.once("error", reject);
		child.once("spawn", () => {
			child.unref();
			resolve();
		});
	});
}

/** Starts the Firefox at a path, resolving to whether it could be launched. */
export async function startFirefox(
	platform: string,
	path: string,
): Promise<boolean> {
	try {
		await (isWindowsFirefox(platform, path)
			? startOnWindows(path)
			: spawnDetached(path));
		return true;
	} catch {
		return false;
	}
}
