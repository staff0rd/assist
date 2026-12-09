import { homedir } from "node:os";
import { join } from "node:path";
import { detectPlatform } from "../../lib/detectPlatform";
import { wslWindowsHome } from "./wslWindowsHome";

/** On WSL the xpi is packed by the Windows-side assist, under the Windows home. */
export function localBuildDir(): string | undefined {
	const home = detectPlatform() === "wsl" ? wslWindowsHome() : homedir();
	return home ? join(home, ".assist", "extension") : undefined;
}
