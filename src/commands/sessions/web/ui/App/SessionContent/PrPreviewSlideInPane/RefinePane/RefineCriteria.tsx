import { Box, Typography } from "@mui/material";
import { AcceptanceCriteriaOutline } from "../../../../AcceptanceCriteriaOutline";
import { CriterionVerdict } from "./CriterionVerdict";
import { criterionTexts } from "./criterionTexts";
import { refineMonoCaptionSx } from "./refineMonoCaptionSx";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withVerdict } from "./withVerdict";

export function RefineCriteria({
	story,
	onChange,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
}) {
	const texts = criterionTexts(story);
	const done = texts.filter((text) => story.verdicts[text] === "ok").length;
	return (
		<>
			<Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
				<Typography
					variant="overline"
					sx={{ flex: 1, color: "text.secondary" }}
				>
					Acceptance criteria
				</Typography>
				<Typography variant="caption" sx={refineMonoCaptionSx}>
					{`${done}/${texts.length} to standard`}
				</Typography>
			</Box>
			<AcceptanceCriteriaOutline
				items={story.criteria}
				onChange={(criteria) => onChange({ ...story, criteria })}
				rowExtra={(item, index) => {
					const text = item.text.trim();
					if (!text) return null;
					return (
						<CriterionVerdict
							number={String(index + 1)}
							value={story.verdicts[text] ?? null}
							onChange={(verdict) =>
								onChange(withVerdict(story, text, verdict))
							}
						/>
					);
				}}
			/>
		</>
	);
}
