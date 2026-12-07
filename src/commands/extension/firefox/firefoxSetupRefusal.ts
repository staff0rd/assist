import type { PolicyTarget } from "./developerEditionPolicyTarget";

const DOWNLOAD_URL = "https://www.mozilla.org/firefox/developer/";

export function firefoxSetupRefusal(
	platform: string,
	target: PolicyTarget | undefined,
): string | undefined {
	if (platform === "wsl")
		return "Firefox setup does not run under WSL — run `assist extension firefox setup` from the native Windows assist instead";
	if (platform !== "macos" && platform !== "windows")
		return `Firefox setup supports macOS and Windows, not ${platform}`;
	if (!target)
		return `Firefox Developer Edition is not installed — download it from ${DOWNLOAD_URL}`;
	return undefined;
}
