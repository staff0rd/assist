type PhaseWithChecks = { manualChecks?: string[] };

/** The item's checks followed by each phase's, in phase order, without repeats. */
export function collectManualChecks(
	phases: PhaseWithChecks[],
	existing: string[] = [],
): string[] {
	const checks = [...existing];
	for (const check of phases.flatMap((p) => p.manualChecks ?? [])) {
		if (!checks.includes(check)) checks.push(check);
	}
	return checks;
}
