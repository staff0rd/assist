import { Box } from "@mui/material";
import { useState } from "react";
import { criterionTexts } from "./criterionTexts";
import type { RefineCriterionActions } from "./RefineCriterionActions";
import { RefineCriterionRow } from "./RefineCriterionRow";
import type { RefineFixActions } from "./RefineFixActions";
import { RefineRemovedCriteria } from "./RefineRemovedCriteria";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineCriteriaRead({
	story,
	actions,
	onVerdict,
	onFix,
}: {
	story: RefineStoryDraft;
	actions: RefineCriterionActions | undefined;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
}) {
	const [noting, setNoting] = useState<number | null>(null);
	return (
		<>
			<Box
				component="ol"
				aria-label="Acceptance criteria"
				sx={{
					m: 0,
					p: 0,
					border: 1,
					borderColor: "divider",
					borderRadius: 2,
					overflow: "hidden",
					listStyle: "none",
				}}
			>
				{criterionTexts(story).map((text, index) => (
					<RefineCriterionRow
						key={`${index}-${text}`}
						story={story}
						index={index}
						text={text}
						noting={noting === index}
						onNoting={(on) => setNoting(on ? index : null)}
						actions={actions}
						onVerdict={onVerdict}
						onFix={onFix}
					/>
				))}
			</Box>
			<RefineRemovedCriteria story={story} onFix={onFix} />
		</>
	);
}
