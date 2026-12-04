import { execFileSync } from "node:child_process";
import { type GitResult, gitInvocation, remoteNames } from "./gitInvocation";

function runGit(cwd: string, args: string[]): GitResult {
	const { file, argv, options } = gitInvocation(cwd, args);
	try {
		const out = execFileSync(file, argv, {
			...options,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		}).trim();
		return { ok: true, out };
	} catch {
		return { ok: false, out: "" };
	}
}

export function tryGit(cwd: string, args: string[]): string | null {
	return runGit(cwd, args).out || null;
}

/**
 * Read a remote URL for the repository at `cwd`, preferring `origin` and
 * falling back to any other remote.
 *
 * `ok` is false only when a git call itself failed, which is what separates a
 * repository that genuinely has no remotes from one whose remote we merely
 * failed to read this time.
 */
export function remoteUrl(cwd: string): { url: string | null; ok: boolean } {
	const origin = runGit(cwd, ["remote", "get-url", "origin"]);
	if (origin.out) return { url: origin.out, ok: true };
	const remotes = runGit(cwd, ["remote"]);
	if (!remotes.ok) return { url: null, ok: false };
	let failed = false;
	for (const remote of remoteNames(remotes.out)) {
		const url = runGit(cwd, ["remote", "get-url", remote]);
		if (url.out) return { url: url.out, ok: true };
		if (!url.ok) failed = true;
	}
	return { url: null, ok: !failed };
}

export function getRemoteOriginUrl(cwd: string): string | null {
	return remoteUrl(cwd).url;
}
