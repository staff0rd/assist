import type { RefineFlag } from "../../github/issue/refine/refineFlagSchema";

export type RefineCriterionUpdate = {
	id: string;
	repo: string;
	number: number;
	criterion: number;
	revised?: string;
	reply?: string;
	flag?: RefineFlag;
};
