import { homedir } from "node:os";
import { join, win32 } from "node:path";

export function firefoxDataDir(
	platform: string,
	env: NodeJS.ProcessEnv = process.env,
	home = homedir(),
): string | undefined {
	if (platform === "macos")
		return join(home, "Library", "Application Support", "Firefox");
	if (platform === "windows" && env.APPDATA)
		return win32.join(env.APPDATA, "Mozilla", "Firefox");
	return undefined;
}
