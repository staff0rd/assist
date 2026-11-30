import { Box } from "@mui/material";
import { CriterionVerdict } from "./CriterionVerdict";
import { RefineCriterionText } from "./RefineCriterionText";
import { RefineCriterionThread } from "./RefineCriterionThread";
import { RefineNoteComposer } from "./RefineNoteComposer";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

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

export function RefineCriterionRow({
	story,
	index,
	text,
	noting,
	onNoting,
	onVerdict,
}: {
	story: RefineStoryDraft;
	index: number;
	text: string;
	noting: boolean;
	onNoting: (noting: boolean) => void;
	onVerdict: RefineVerdictAction;
}) {
	const number = String(index + 1);
	return (
		<Box component="li" sx={rowSx}>
			<RefineCriterionText number={number} text={text} />
			<Box data-preview-skip>
				<CriterionVerdict
					number={number}
					value={story.verdicts[text] ?? null}
					onChange={(verdict) => {
						onNoting(verdict === "work");
						onVerdict(index, text, verdict);
					}}
				/>
			</Box>
			<RefineCriterionThread entries={story.threads[String(index)]} />
			{noting && (
				<RefineNoteComposer
					number={number}
					onSend={(note) => {
						onNoting(false);
						onVerdict(index, text, "work", note);
					}}
				/>
			)}
		</Box>
	);
}
