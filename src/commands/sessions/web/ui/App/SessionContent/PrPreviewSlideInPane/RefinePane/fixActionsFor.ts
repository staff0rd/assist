import type { RefineEvent } from "../../../../../../../github/issue/refine/refineEventRequestSchema";
import { criterionTexts } from "./criterionTexts";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withFix } from "./withFix";
import { withoutFix } from "./withoutFix";

export function fixActionsFor(
	story: RefineStoryDraft | undefined,
	change: (story: RefineStoryDraft) => void,
	send: (event: RefineEvent) => unknown,
): RefineFixActions {
	const report = (
		criterion: number,
		text: string,
		label: string,
		criteria: string[],
		undone: boolean,
	) =>
		story &&
		send({
			kind: "fix",
			repo: story.repo,
			number: story.number,
			criterion,
			text,
			label,
			criteria,
			undone,
		});
	return {
		use: (index, fix) => {
			const text = story && criterionTexts(story)[index];
			if (!story || text === undefined) return;
			change(withFix(story, index, fix));
			report(index + 1, text, fix.label, fix.criteria, false);
		},
		undo: (applied) => {
			const fix = story?.fixes[applied];
			if (!story || !fix) return;
			const next = withoutFix(story, applied);
			change(next);
			const criterion = criterionTexts(next).indexOf(fix.original) + 1;
			report(criterion, fix.original, fix.label, fix.texts, true);
		},
	};
}
