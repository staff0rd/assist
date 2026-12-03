import { AcceptanceCriteriaOutline } from "../../../../AcceptanceCriteriaOutline";
import { CriterionVerdict } from "./CriterionVerdict";
import type { RefineCriterionComments } from "./RefineCriterionComments";
import { RefineCriteriaHeading } from "./RefineCriteriaHeading";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";
import { criterionTexts } from "./criterionTexts";

export function RefineCriteria({
	story,
	onChange,
	onVerdict,
	comments,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
	onVerdict: RefineVerdictAction;
	comments: RefineCriterionComments | undefined;
}) {
	return (
		<>
			<RefineCriteriaHeading story={story} />
			<AcceptanceCriteriaOutline
				items={story.criteria}
				onChange={(criteria) => onChange({ ...story, criteria })}
				onComment={comments?.onComment}
				commentUnavailable={comments?.unavailable}
				rowExtra={(item) => {
					const text = item.text.trim();
					if (!text || item.depth > 0) return null;
					const number = criterionTexts(story).indexOf(text);
					return (
						<CriterionVerdict
							number={String(number + 1)}
							value={story.verdicts[text] ?? null}
							onChange={(verdict) => onVerdict(number, text, verdict, "")}
						/>
					);
				}}
			/>
		</>
	);
}
