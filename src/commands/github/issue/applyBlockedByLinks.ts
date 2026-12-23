import { addBlockedBy } from "./addBlockedBy";
import type { BlockedByLink } from "./BlockedByLink";

export function applyBlockedByLinks(
	child: string,
	childId: string,
	links: BlockedByLink[],
): void {
	let failed = false;
	for (const link of links) {
		try {
			addBlockedBy(childId, link.id);
			console.log(`${child} is now blocked by ${link.label}`);
		} catch (error) {
			failed = true;
			const message = error instanceof Error ? error.message : String(error);
			console.error(
				`Adding the Blocked by link from ${child} to ${link.label} failed: ${message.trim()}`,
			);
		}
	}
	if (failed) process.exit(1);
}
