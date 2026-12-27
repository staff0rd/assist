import { getCachedOriginResolution } from "../../backlog/getCachedOrigin";
import type { OriginResolution } from "../../backlog/getCurrentOrigin";

export function originResolutionForCwd(
	cwd: string | undefined,
): OriginResolution | undefined {
	return cwd ? getCachedOriginResolution(cwd) : undefined;
}

export function originForCwd(cwd: string | undefined): string | undefined {
	return originResolutionForCwd(cwd)?.origin;
}
