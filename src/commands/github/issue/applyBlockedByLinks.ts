import { addBlockedBy } from "./addBlockedBy";
import type { BlockedByChange } from "./BlockedByLink";
import { removeBlockedBy } from "./removeBlockedBy";

const ACTIONS = {
	add: { apply: addBlockedBy, done: "is now", failing: "Adding" },
	remove: {
		apply: removeBlockedBy,
		done: "is no longer",
		failing: "Removing",
	},
};

export function applyBlockedByLinks(
	child: string,
	childId: string,
	changes: BlockedByChange[],
): void {
	let failed = false;
	for (const { action, id, label } of changes) {
		const { apply, done, failing } = ACTIONS[action];
		try {
			apply(childId, id);
			console.log(`${child} ${done} blocked by ${label}`);
		} catch (error) {
			failed = true;
			const message = error instanceof Error ? error.message : String(error);
			console.error(
				`${failing} the Blocked by link from ${child} to ${label} failed: ${message.trim()}`,
			);
		}
	}
	if (failed) process.exit(1);
}
