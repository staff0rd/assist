import { Box } from "@mui/material";
import { useState } from "react";
import { criterionTexts } from "./criterionTexts";
import { RefineCriterionRow } from "./RefineCriterionRow";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineCriteriaRead({
	story,
	onVerdict,
}: {
	story: RefineStoryDraft;
	onVerdict: RefineVerdictAction;
}) {
	const [noting, setNoting] = useState<number | null>(null);
	return (
		<Box
			component="ol"
			aria-label="Acceptance criteria"
			sx={{
				m: 0,
				px: 1,
				border: 1,
				borderColor: "divider",
				borderRadius: 1,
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
					onVerdict={onVerdict}
				/>
			))}
		</Box>
	);
}
