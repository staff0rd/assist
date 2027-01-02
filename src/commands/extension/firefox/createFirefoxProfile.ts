import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { isWindowsFirefox } from "./isWindowsFirefox";
import { launchFailure } from "./launchFailure";
import { runPowershell } from "./runPowershell";
import { startProcessPs1 } from "./startProcessPs1";

const CREATE_TIMEOUT_MS = 20_000;
const EXIT_TIMEOUT_MS = 15_000;

/** Creates a Firefox profile unless one has that name, resolving to why it could not, if it could not. Works while another profile is running. */
export async function createFirefoxProfile(
	platform: string,
	path: string,
	name: string,
): Promise<string | undefined> {
	const args = ["-CreateProfile", name];
	try {
		if (isWindowsFirefox(platform, path))
			await runPowershell(
				// why: ExitCode stays empty unless the handle was read while the process ran
				`$p = ${startProcessPs1(path, args)} -PassThru; $null = $p.Handle; if (-not $p.WaitForExit(${EXIT_TIMEOUT_MS})) { [Console]::Error.WriteLine('Firefox did not finish within ${EXIT_TIMEOUT_MS / 1000}s'); exit 1 }; exit $p.ExitCode`,
				CREATE_TIMEOUT_MS,
			);
		else await promisify(execFile)(path, args, { timeout: CREATE_TIMEOUT_MS });
		return undefined;
	} catch (error) {
		return launchFailure(error);
	}
}
