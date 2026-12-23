import { win32 } from "node:path";
import { expandTilde } from "../../../shared/expandTilde";

const APP_NAME = "Firefox Developer Edition";

function defaultFirefoxPath(platform: string, env: NodeJS.ProcessEnv): string {
	switch (platform) {
		case "wsl":
			return win32.join(String.raw`C:\Program Files`, APP_NAME, "firefox.exe");
		case "windows":
			return win32.join(
				env.ProgramFiles ?? String.raw`C:\Program Files`,
				APP_NAME,
				"firefox.exe",
			);
		case "macos":
			return `/Applications/${APP_NAME}.app/Contents/MacOS/firefox`;
		default:
			// why: where Mozilla's own firefox-devedition package installs it
			return "/usr/lib/firefox-devedition/firefox";
	}
}

/** The Firefox executable to use: `browser.firefoxPath`, or Developer Edition's standard install path. */
export function resolveFirefoxPath(
	platform: string,
	configured: string | undefined,
	env: NodeJS.ProcessEnv = process.env,
): string {
	if (!configured) return defaultFirefoxPath(platform, env);
	const path = expandTilde(configured);
	const mounted = platform === "wsl" && /^\/mnt\/([a-z])\/(.+)$/i.exec(path);
	return mounted
		? win32.join(`${mounted[1].toUpperCase()}:\\`, mounted[2])
		: path;
}
