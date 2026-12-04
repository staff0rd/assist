import { execFile } from "node:child_process";
import { type GitResult, gitInvocation, remoteNames } from "./gitInvocation";

/** Non-blocking git call, for request handlers that must not stall the event loop. */
export function runGitAsync(cwd: string, args: string[]): Promise<GitResult> {
	const { file, argv, options } = gitInvocation(cwd, args);
	return new Promise((resolve) => {
		execFile(file, argv, { ...options, encoding: "utf8" }, (error, stdout) =>
			resolve(
				error ? { ok: false, out: "" } : { ok: true, out: stdout.trim() },
			),
		);
	});
}

/**
 * Non-blocking {@link ./remoteUrl.remoteUrl}: prefers `origin`, otherwise reads
 * every other remote's URL in parallel and takes the first in listing order.
 */
export async function remoteUrlAsync(
	cwd: string,
): Promise<{ url: string | null; ok: boolean }> {
	const origin = await runGitAsync(cwd, ["remote", "get-url", "origin"]);
	if (origin.out) return { url: origin.out, ok: true };
	const remotes = await runGitAsync(cwd, ["remote"]);
	if (!remotes.ok) return { url: null, ok: false };
	const urls = await Promise.all(
		remoteNames(remotes.out).map((remote) =>
			runGitAsync(cwd, ["remote", "get-url", remote]),
		),
	);
	const found = urls.find((url) => url.out);
	if (found) return { url: found.out, ok: true };
	return { url: null, ok: urls.every((url) => url.ok) };
}
