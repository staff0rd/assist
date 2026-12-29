/** Where a create is routed: a bare `launchedFrom` keeps it on this daemon, so a launch on a named node drops it. */
export function launchOrigin(
	node: string | undefined,
	launchedFrom: string | undefined,
): { node: string } | { launchedFrom: string | undefined } {
	return node ? { node } : { launchedFrom };
}
