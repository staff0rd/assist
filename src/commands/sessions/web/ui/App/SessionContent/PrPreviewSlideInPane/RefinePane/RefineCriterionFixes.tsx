import { RefineAppliedFixNote } from "./RefineAppliedFixNote";
import { RefineCriterionFlag } from "./RefineCriterionFlag";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineCriterionFixes({
	story,
	index,
	text,
	onFix,
}: {
	story: RefineStoryDraft;
	index: number;
	text: string;
	onFix: RefineFixActions;
}) {
	const flag = story.flags[text];
	const applied = story.fixes.findIndex((fix) => fix.texts.includes(text));
	const fix = story.fixes[applied];
	return (
		<>
			{flag && (
				<RefineCriterionFlag
					number={String(index + 1)}
					flag={flag}
					showFixes={story.verdicts[text] !== "ok"}
					onUse={(chosen) => onFix.use(index, chosen)}
				/>
			)}
			{fix && (
				<RefineAppliedFixNote
					label={fix.label}
					onUndo={() => onFix.undo(applied)}
				/>
			)}
		</>
	);
}
