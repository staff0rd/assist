import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { isWindowsFirefox } from "./isWindowsFirefox";

function localPath(platform: string, path: string): string {
	if (platform !== "wsl" || !isWindowsFirefox(platform, path)) return path;
	return execFileSync("wslpath", ["-u", path], {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "ignore"],
	}).trim();
}

/** Whether a file exists at a Firefox path, which from WSL may be a Windows path. */
export function firefoxExists(platform: string, path: string): boolean {
	try {
		return statSync(localPath(platform, path)).isFile();
	} catch {
		return false;
	}
}
