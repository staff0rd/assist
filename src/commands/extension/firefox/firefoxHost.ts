import { isWindowsFirefox } from "./isWindowsFirefox";

/** The system the Firefox at a path runs on, which from WSL may be Windows. */
export function firefoxHost(platform: string, path: string): string {
	if (platform !== "wsl") return platform;
	return isWindowsFirefox(platform, path) ? "windows" : "linux";
}
