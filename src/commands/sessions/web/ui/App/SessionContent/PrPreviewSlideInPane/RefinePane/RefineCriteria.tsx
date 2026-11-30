import { AcceptanceCriteriaOutline } from "../../../../AcceptanceCriteriaOutline";
import { CriterionVerdict } from "./CriterionVerdict";
import { RefineCriteriaHeading } from "./RefineCriteriaHeading";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";
import { criterionTexts } from "./criterionTexts";

export function RefineCriteria({
	story,
	onChange,
	onVerdict,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
	onVerdict: RefineVerdictAction;
}) {
	return (
		<>
			<RefineCriteriaHeading story={story} />
			<AcceptanceCriteriaOutline
				items={story.criteria}
				onChange={(criteria) => onChange({ ...story, criteria })}
				rowExtra={(item, index) => {
					const text = item.text.trim();
					if (!text) return null;
					const number = criterionTexts(story).indexOf(text);
					return (
						<CriterionVerdict
							number={String(index + 1)}
							value={story.verdicts[text] ?? null}
							onChange={(verdict) => onVerdict(number, text, verdict, "")}
						/>
					);
				}}
			/>
		</>
	);
}
