import { runScript } from "../runScript";

const SCRIPT_TIMEOUT_MS = 4_000;

export const runMacScript = (script: string): Promise<string> =>
	runScript("osascript", ["-l", "JavaScript", "-e", script], SCRIPT_TIMEOUT_MS);
