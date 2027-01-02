import { spawn } from "node:child_process";
import { isWindowsFirefox } from "./isWindowsFirefox";
import { launchFailure } from "./launchFailure";
import { runPowershell } from "./runPowershell";
import { startProcessPs1 } from "./startProcessPs1";

const LAUNCH_TIMEOUT_MS = 15_000;

function spawnDetached(path: string, args: string[]): Promise<void> {
	return new Promise((resolve, reject) => {
		const child = spawn(path, args, { detached: true, stdio: "ignore" });
		child.once("error", reject);
		child.once("spawn", () => {
			child.unref();
			resolve();
		});
	});
}

/** Starts the Firefox at a path with `args`, which must hold no spaces, resolving to why it could not be launched, if it could not. */
export async function startFirefox(
	platform: string,
	path: string,
	args: string[],
): Promise<string | undefined> {
	try {
		await (isWindowsFirefox(platform, path)
			? runPowershell(startProcessPs1(path, args), LAUNCH_TIMEOUT_MS)
			: spawnDetached(path, args));
		return undefined;
	} catch (error) {
		return launchFailure(error);
	}
}
