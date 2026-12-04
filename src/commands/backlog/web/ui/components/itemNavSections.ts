import { isDocsRefreshItem } from "../../../isDocsRefreshItem";
import type { BacklogItem, PhaseStatus } from "../types";
import { ITEM_SECTION_IDS, phaseAnchor } from "./itemSectionAnchor";
import { phaseNavCaption } from "./phaseNavCaption";
import { displayedPhases, phaseStatus } from "./sessionsByPhase";

export type ItemNavSection = {
	id: string;
	label: string;
	title?: string;
	status?: PhaseStatus;
	caption?: string;
	nested?: boolean;
};

function planSections(item: BacklogItem): ItemNavSection[] {
	const phases = item.plan ?? [];
	if (phases.length === 0) return [];
	const { phases: allPhases } = displayedPhases(
		phases,
		item.phaseSessions,
		isDocsRefreshItem(item),
	);
	return [
		{ id: ITEM_SECTION_IDS.plan, label: "Phases" },
		...allPhases.map((phase, i) => {
			const caption = phaseNavCaption(item, phase, i, phases.length);
			return {
				id: phaseAnchor(i).id,
				label: `${i + 1}`,
				title: phase.name,
				status: phaseStatus(i, item.currentPhase, item),
				...(caption ? { caption } : {}),
				nested: true,
			};
		}),
	];
}

export function itemNavSections(item: BacklogItem): ItemNavSection[] {
	const sections: ItemNavSection[] = [];
	if (item.description)
		sections.push({ id: ITEM_SECTION_IDS.description, label: "Description" });
	if (item.acceptanceCriteria.length > 0)
		sections.push({
			id: ITEM_SECTION_IDS.acceptanceCriteria,
			label: "Acceptance Criteria",
		});
	if ((item.docsRefreshFor?.length ?? 0) > 0)
		sections.push({
			id: ITEM_SECTION_IDS.docsRefreshFor,
			label: "Refreshes docs for",
		});
	sections.push(...planSections(item));
	if ((item.gitRefs?.length ?? 0) + (item.conversations?.length ?? 0) > 0)
		sections.push({ id: ITEM_SECTION_IDS.activity, label: "Activity" });
	if ((item.comments?.length ?? 0) > 0)
		sections.push({ id: ITEM_SECTION_IDS.comments, label: "Comments" });
	return sections;
}
