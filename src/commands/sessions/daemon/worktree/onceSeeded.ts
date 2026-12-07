import type { SeedOutcome } from "./SeedOutcome";

export function onceSeeded(
	onSeeded: (outcome: SeedOutcome) => void,
): (outcome: SeedOutcome | undefined) => void {
	let seeded = false;
	return (outcome) => {
		if (!outcome || seeded) return;
		seeded = true;
		onSeeded(outcome);
	};
}
