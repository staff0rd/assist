import {
	isOutsideRepo,
	normalizeOrigin,
	type OriginResolution,
} from "./getCurrentOrigin";
import { remoteUrlAsync, runGitAsync } from "./remoteUrlAsync";

/** Non-blocking {@link ./getCurrentOrigin.resolveCurrentOrigin}. */
export async function resolveCurrentOriginAsync(
	cwd: string,
): Promise<OriginResolution> {
	if (isOutsideRepo(cwd)) return { origin: `local:${cwd}`, stable: false };
	const remote = await remoteUrlAsync(cwd);
	if (remote.url) return { origin: normalizeOrigin(remote.url), stable: true };
	const root = await runGitAsync(cwd, ["rev-parse", "--show-toplevel"]);
	return { origin: `local:${root.out || cwd}`, stable: remote.ok };
}
