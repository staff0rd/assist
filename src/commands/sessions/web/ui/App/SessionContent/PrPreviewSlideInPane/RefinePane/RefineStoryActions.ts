import type { RefineCriterionActions } from "./RefineCriterionActions";

export type RefineStoryActions = {
	criteria: RefineCriterionActions;
	remove: () => void;
	keep: () => void;
	close: () => void;
};
