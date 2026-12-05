import { formatOriginRepo } from "../formatOriginRepo";
import { renderManualChecksSection } from "../renderManualChecksSection";
import { renderPhaseSection } from "../renderPhaseSection";
import type { ProposedItem } from "./proposedItemSchema";

export function renderProposedItem(item: ProposedItem, origin: string): string {
	const sections = [
		`**Repo:** ${formatOriginRepo(origin)}`,
		`**Type:** ${item.type}`,
	];

	if (item.summary) sections.push(`**Why:** ${item.summary}`);

	if (item.description) sections.push("## Description", item.description);

	if (item.acceptanceCriteria.length > 0)
		sections.push(
			"## Acceptance Criteria",
			item.acceptanceCriteria.map((ac, i) => `${i + 1}. ${ac}`).join("\n"),
		);

	if (item.phases.length > 0)
		sections.push("## Plan", ...item.phases.map(renderPhaseSection));

	sections.push(...renderManualChecksSection(item.manualChecks));

	return sections.join("\n\n");
}
