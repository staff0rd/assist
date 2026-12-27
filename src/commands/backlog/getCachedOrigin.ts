import {
	type OriginResolution,
	resolveCurrentOrigin,
} from "./getCurrentOrigin";
import { gitConfigFingerprint } from "./gitConfigFingerprint";
import { resolveCurrentOriginAsync } from "./resolveCurrentOriginAsync";

type CachedOrigin = { origin: string; fingerprint: string | null };

const stableOrigins = new Map<string, CachedOrigin>();
const inFlight = new Map<string, Promise<string>>();

// why: a clone that has been deleted, or cannot be read from here, has no fingerprint; its last known origin still attributes its sessions
function unchangedOrigin(
	cwd: string,
	fingerprint: string | null,
): string | undefined {
	const cached = stableOrigins.get(cwd);
	if (!cached) return undefined;
	const unchanged = fingerprint === null || fingerprint === cached.fingerprint;
	return unchanged ? cached.origin : undefined;
}

/** Cache a stable resolution; an unstable one yields to the last known origin. */
function settle(
	cwd: string,
	fingerprint: string | null,
	resolved: OriginResolution,
): OriginResolution {
	if (resolved.stable) {
		stableOrigins.set(cwd, { origin: resolved.origin, fingerprint });
		return resolved;
	}
	const lastKnown = stableOrigins.get(cwd)?.origin;
	return { origin: lastKnown ?? resolved.origin, stable: false };
}

/**
 * Resolve the origin for `cwd`, running git only on first use and after the git
 * config holding its remotes has changed. Only stable results are memoised, so a
 * transient git failure is retried.
 */
export function getCachedOriginResolution(cwd: string): OriginResolution {
	// why: read before git runs, so a change made during the lookup is noticed by the next one
	const fingerprint = gitConfigFingerprint(cwd);
	const cached = unchangedOrigin(cwd, fingerprint);
	if (cached !== undefined) return { origin: cached, stable: true };
	return settle(cwd, fingerprint, resolveCurrentOrigin(cwd));
}

export function getCachedOrigin(cwd: string): string {
	return getCachedOriginResolution(cwd).origin;
}

/**
 * Non-blocking {@link getCachedOrigin}: resolves the origin with async git
 * calls, sharing one lookup between concurrent callers for the same cwd.
 */
export function getCachedOriginAsync(cwd: string): Promise<string> {
	const fingerprint = gitConfigFingerprint(cwd);
	const cached = unchangedOrigin(cwd, fingerprint);
	if (cached !== undefined) return Promise.resolve(cached);
	const pending = inFlight.get(cwd);
	if (pending) return pending;
	const lookup = resolveCurrentOriginAsync(cwd)
		.then((resolved) => settle(cwd, fingerprint, resolved).origin)
		.finally(() => inFlight.delete(cwd));
	inFlight.set(cwd, lookup);
	return lookup;
}
