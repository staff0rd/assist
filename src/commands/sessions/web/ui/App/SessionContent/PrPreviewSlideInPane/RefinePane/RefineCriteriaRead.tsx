import { Box, Typography } from "@mui/material";
import { CriterionVerdict } from "./CriterionVerdict";
import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withVerdict } from "./withVerdict";

const rowSx = {
	display: "grid",
	gridTemplateColumns: "max-content minmax(0, 1fr) max-content",
	columnGap: 1,
	alignItems: "start",
	py: 0.75,
	borderTop: 1,
	borderColor: "divider",
	"&:first-of-type": { borderTop: 0 },
} as const;

export function RefineCriteriaRead({
	story,
	onChange,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
}) {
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
				<Box component="li" key={`${index}-${text}`} sx={rowSx}>
					<Typography
						variant="body2"
						sx={{
							fontFamily: "fontFamilyMono",
							color: "text.secondary",
							pt: 0.25,
						}}
					>
						{`${index + 1}.`}
					</Typography>
					<Typography variant="body2" sx={{ whiteSpace: "pre-wrap", pt: 0.25 }}>
						{text}
					</Typography>
					<Box data-preview-skip>
						<CriterionVerdict
							number={String(index + 1)}
							value={story.verdicts[text] ?? null}
							onChange={(verdict) =>
								onChange(withVerdict(story, text, verdict))
							}
						/>
					</Box>
				</Box>
			))}
		</Box>
	);
}
