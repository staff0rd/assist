import { AcceptanceCriteriaOutline } from "../../../../AcceptanceCriteriaOutline";
import { CriterionVerdict } from "./CriterionVerdict";
import { RefineCriteriaHeading } from "./RefineCriteriaHeading";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withVerdict } from "./withVerdict";

export function RefineCriteria({
	story,
	onChange,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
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
