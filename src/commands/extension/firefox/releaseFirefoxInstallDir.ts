import { join, win32 } from "node:path";

export function releaseFirefoxInstallDir(
	platform: string,
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	if (platform === "macos")
		return join("/Applications", "Firefox.app", "Contents", "MacOS");
	if (platform === "windows" && env.ProgramFiles)
		return win32.join(env.ProgramFiles, "Mozilla Firefox");
	return undefined;
}
