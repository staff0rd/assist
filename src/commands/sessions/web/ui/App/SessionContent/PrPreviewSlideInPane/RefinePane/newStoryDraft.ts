import type { AcceptanceCriterion } from "../../../../splitAcceptanceCriteria";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function newStoryDraft(
	repo: string,
	criteria: AcceptanceCriterion[] = [],
): RefineStoryDraft {
	return {
		id: `new-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
		number: 0,
		repo,
		title: "",
		narrative: { asA: "", iWant: "", soThat: "" },
		criteria,
		verdicts: {},
		threads: {},
		flags: {},
		fixes: [],
		appliedUpdates: [],
		githubSnapshot: null,
		everPushed: false,
		pushedHere: false,
		openedBody: "",
		storageKey: "",
		removal: null,
	};
}
