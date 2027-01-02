import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { cleanOpStderr } from "../../testflight/cleanOpStderr";
import { OpLockedError } from "./OpLockedError";
import { resolveOpPath } from "./resolveOpPath";

const run = promisify(execFile);

export type OpRunner = (args: string[]) => Promise<string>;

const SIGNED_OUT =
	/not (currently )?signed in|sign in|no accounts? (configured|found)|session expired|authoriz|locked/i;

const SET_PATH = "`assist config set browser.opPath <path> --node`";

function howToSignIn(platform: string): string {
	const app = platform === "wsl" ? "the Windows 1Password app" : "1Password";
	return `Unlock ${app} with Settings > Developer > "Integrate with 1Password CLI" turned on (https://developer.1password.com/docs/cli/app-integration/), or run \`op signin\``;
}

function opFailure(path: string, platform: string, error: unknown): Error {
	const { code, stderr, killed } = error as {
		code?: unknown;
		stderr?: string;
		killed?: boolean;
	};
	if (killed)
		return new OpLockedError(
			"1Password was not unlocked in time; unlock it and try again",
		);
	if (code === "ENOENT")
		return new Error(
			`could not run the 1Password CLI at ${path}; set the one to use with ${SET_PATH}`,
		);
	const reason = cleanOpStderr(stderr ?? "").replace(
		/^\[ERROR\]\s*\S+\s+\S+\s*/gm,
		"",
	);
	if (SIGNED_OUT.test(reason))
		return new OpLockedError(
			`the 1Password CLI (${path}) is not signed in: ${reason}. ${howToSignIn(platform)}`,
		);
	return new Error(
		`the 1Password CLI (${path}) failed: ${reason || (error as Error).message}`,
	);
}

/** Runs the 1Password CLI found by `resolveOpPath`, returning its stdout. Secrets it prints stay in this process. */
export function createOpRunner({
	platform,
	configured,
	timeoutMs,
}: {
	platform: string;
	configured?: string;
	timeoutMs?: number;
}): OpRunner {
	const found = resolveOpPath({ configured, platform });
	if ("tried" in found)
		throw new Error(
			`could not find the 1Password CLI (tried ${found.tried.join(", ")}). Install it from https://developer.1password.com/docs/cli/get-started/, or set its path with ${SET_PATH}`,
		);
	return async (args) => {
		try {
			const { stdout } = await run(found.path, args, {
				maxBuffer: 20 * 1024 * 1024,
				timeout: timeoutMs,
			});
			return stdout;
		} catch (error) {
			throw opFailure(found.path, platform, error);
		}
	};
}
