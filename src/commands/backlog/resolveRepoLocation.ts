import { existsSync } from "node:fs";
import { cloneTargetDir } from "./cloneTargetDir";
import { getCachedOriginAsync } from "./getCachedOrigin";
import { getCurrentOrigin } from "./getCurrentOrigin";

type RepoLocation = { cwd?: string; cloneTarget?: string };

type Probe = { location: RepoLocation } | { existing: string };

export function resolveRepoLocation(
	origin: string,
	knownCwd: string | undefined,
	baseDir: string,
): RepoLocation {
	const probe = probeLocation(origin, knownCwd, baseDir);
	if ("location" in probe) return probe.location;
	return adopt(probe.existing, getCurrentOrigin(probe.existing), origin);
}

/**
 * Non-blocking {@link resolveRepoLocation}: an existing checkout's origin is
 * read with async git and memoised per path, so request handlers don't stall
 * the event loop.
 */
export async function resolveRepoLocationAsync(
	origin: string,
	knownCwd: string | undefined,
	baseDir: string,
): Promise<RepoLocation> {
	const probe = probeLocation(origin, knownCwd, baseDir);
	if ("location" in probe) return probe.location;
	const existingOrigin = await getCachedOriginAsync(probe.existing);
	return adopt(probe.existing, existingOrigin, origin);
}

function probeLocation(
	origin: string,
	knownCwd: string | undefined,
	baseDir: string,
): Probe {
	if (knownCwd) return { location: { cwd: knownCwd } };
	const target = cloneTargetDir(origin, baseDir);
	if (!target) return { location: {} };
	if (!existsSync(target)) return { location: { cloneTarget: target } };
	return { existing: target };
}

function adopt(
	target: string,
	targetOrigin: string,
	origin: string,
): RepoLocation {
	return targetOrigin.toLowerCase() === origin.toLowerCase()
		? { cwd: target }
		: { cloneTarget: target };
}
