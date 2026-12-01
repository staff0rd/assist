import { RefineCriterionItem } from "./RefineCriterionItem";
import { RefineCriterionControls } from "./RefineCriterionControls";
import type { RefineCriterionActions } from "./RefineCriterionActions";
import { RefineCriterionFixes } from "./RefineCriterionFixes";
import { RefineCriterionText } from "./RefineCriterionText";
import { RefineCriterionThread } from "./RefineCriterionThread";
import { RefineNoteComposer } from "./RefineNoteComposer";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineCriterionRow({
	story,
	index,
	text,
	noting,
	onNoting,
	actions,
	onVerdict,
	onFix,
}: {
	story: RefineStoryDraft;
	index: number;
	text: string;
	noting: boolean;
	onNoting: (noting: boolean) => void;
	actions: RefineCriterionActions | undefined;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
}) {
	const number = String(index + 1);
	return (
		<RefineCriterionItem verdict={story.verdicts[text] ?? null}>
			<RefineCriterionText number={number} story={story} index={index} />
			<RefineCriterionControls
				number={number}
				verdict={story.verdicts[text] ?? null}
				actions={actions}
				onVerdict={(verdict) => {
					onNoting(verdict === "work");
					onVerdict(index, text, verdict);
				}}
				onMove={(toId) => actions?.move(index, toId)}
			/>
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
		</RefineCriterionItem>
	);
}
