import { addBlockedBy } from "./addBlockedBy";
import type { BlockedByLink } from "./BlockedByLink";

export function addCreatedIssueBlockedBy(
	issueId: string,
	links: BlockedByLink[],
): void {
	const added: string[] = [];
	const failed: string[] = [];
	for (const { id, label } of links) {
		try {
			addBlockedBy(issueId, id);
			added.push(label);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			failed.push(
				`adding its Blocked by link to ${label} failed: ${message.trim()}`,
			);
		}
	}
	if (failed.length === 0) return;
	const applied = added.length
		? [`it is now blocked by ${added.join(", ")}`]
		: [];
	throw new Error([...failed, ...applied].join("; "));
}
