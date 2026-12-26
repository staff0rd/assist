import { execFile } from "node:child_process";
import { promisify } from "node:util";

const SCRIPT_TIMEOUT_MS = 4_000;

export async function runMacScript(script: string): Promise<string> {
	const { stdout } = await promisify(execFile)(
		"osascript",
		["-l", "JavaScript", "-e", script],
		{ timeout: SCRIPT_TIMEOUT_MS },
	);
	return stdout.trim();
}
