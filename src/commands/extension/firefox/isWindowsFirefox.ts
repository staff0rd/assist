/** Whether a Firefox path belongs to Windows, which from WSL it does unless it is a Linux path. */
export function isWindowsFirefox(platform: string, path: string): boolean {
	if (platform === "windows") return true;
	return platform === "wsl" && /^([a-z]:[\\/]|\\\\)/i.test(path);
}
