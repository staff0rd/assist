import { itemPrediction } from "../../../itemPrediction";
import type { BacklogItem } from "../types";
import type { ItemNavSection } from "./itemNavSections";
import { ITEM_SECTION_IDS } from "./itemSectionAnchor";

export function leadingNavSections(item: BacklogItem): ItemNavSection[] {
	const sections: ItemNavSection[] = [];
	if (item.description)
		sections.push({ id: ITEM_SECTION_IDS.description, label: "Description" });
	if (item.acceptanceCriteria.length > 0)
		sections.push({
			id: ITEM_SECTION_IDS.acceptanceCriteria,
			label: "Acceptance Criteria",
		});
	const prediction = itemPrediction(item.comments);
	if (prediction)
		sections.push({ id: ITEM_SECTION_IDS.prediction, label: prediction.label });
	return sections;
}
