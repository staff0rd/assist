import { realpathSync } from "node:fs";
import { win32 } from "node:path";
import { isWindowsFirefox } from "./isWindowsFirefox";
import {
	type FirefoxProbe,
	firefoxProbe,
	runningFirefoxPaths,
} from "./runningFirefoxPaths";

function comparable(platform: string, path: string): string {
	if (platform === "windows") return win32.normalize(path).toLowerCase();
	try {
		return realpathSync(path);
	} catch {
		return path;
	}
}

/** Whether the Firefox at a path is running, or any Firefox when no path is given. Undefined when that can't be determined. */
export async function isFirefoxRunning(
	platform: string,
	path?: string,
	probe: FirefoxProbe = firefoxProbe,
): Promise<boolean | undefined> {
	const host =
		platform === "wsl"
			? isWindowsFirefox(platform, path ?? "")
				? "windows"
				: "linux"
			: platform;
	try {
		const running = await runningFirefoxPaths(host, probe);
		if (path === undefined) return running.length > 0;
		const wanted = comparable(host, path);
		if (running.some((exe) => exe && comparable(host, exe) === wanted))
			return true;
		return running.includes(undefined) ? undefined : false;
	} catch {
		return undefined;
	}
}
