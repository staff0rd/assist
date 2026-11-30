import { Box } from "@mui/material";
import { CriterionVerdict } from "./CriterionVerdict";
import { RefineCriterionFixes } from "./RefineCriterionFixes";
import { RefineCriterionText } from "./RefineCriterionText";
import { RefineCriterionThread } from "./RefineCriterionThread";
import { RefineNoteComposer } from "./RefineNoteComposer";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";
import { refineCriterionRowSx } from "./refineCriterionRowSx";

export function RefineCriterionRow({
	story,
	index,
	text,
	noting,
	onNoting,
	onVerdict,
	onFix,
}: {
	story: RefineStoryDraft;
	index: number;
	text: string;
	noting: boolean;
	onNoting: (noting: boolean) => void;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
}) {
	const number = String(index + 1);
	return (
		<Box component="li" sx={refineCriterionRowSx}>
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
			<RefineCriterionFixes
				story={story}
				index={index}
				text={text}
				onFix={onFix}
			/>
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
