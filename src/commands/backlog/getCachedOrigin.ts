import { resolveCurrentOrigin } from "./getCurrentOrigin";
import { resolveCurrentOriginAsync } from "./resolveCurrentOriginAsync";

const stableOrigins = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();

export function getCachedOrigin(cwd: string): string {
	const cached = stableOrigins.get(cwd);
	if (cached !== undefined) return cached;
	const { origin, stable } = resolveCurrentOrigin(cwd);
	if (stable) stableOrigins.set(cwd, origin);
	return origin;
}

/**
 * Non-blocking {@link getCachedOrigin}: resolves the origin with async git calls
 * on first use, sharing one lookup between concurrent callers for the same cwd.
 * Only stable results are memoised, so a transient git failure is retried.
 */
export function getCachedOriginAsync(cwd: string): Promise<string> {
	const cached = stableOrigins.get(cwd);
	if (cached !== undefined) return Promise.resolve(cached);
	const pending = inFlight.get(cwd);
	if (pending) return pending;
	const lookup = resolveCurrentOriginAsync(cwd)
		.then(({ origin, stable }) => {
			if (stable) stableOrigins.set(cwd, origin);
			return origin;
		})
		.finally(() => inFlight.delete(cwd));
	inFlight.set(cwd, lookup);
	return lookup;
}
