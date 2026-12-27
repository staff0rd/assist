import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { scriptFailure } from "./scriptFailure";

/** Runs a script passed as an argument, failing with a reason that leaves the script out. */
export async function runScript(
	command: string,
	args: string[],
	timeout: number,
): Promise<string> {
	try {
		const { stdout } = await promisify(execFile)(command, args, {
			timeout,
			windowsHide: true,
		});
		return stdout.trim();
	} catch (error) {
		throw new Error(scriptFailure(command, error, timeout));
	}
}
