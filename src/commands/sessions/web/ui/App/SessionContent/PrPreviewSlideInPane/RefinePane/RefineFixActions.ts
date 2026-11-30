import type { RefineFix } from "../../../../../../../github/issue/refine/refineFlagSchema";

export type RefineFixActions = {
	use: (index: number, fix: RefineFix) => void;
	undo: (applied: number) => void;
};
