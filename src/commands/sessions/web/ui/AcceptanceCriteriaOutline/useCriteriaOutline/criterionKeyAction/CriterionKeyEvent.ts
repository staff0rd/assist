import type { CriteriaEdit } from "../../CriteriaEdit";
import type { CriterionCaret } from "../../CriterionFocus";

export type CriterionKeyEvent = {
	key: string;
	shift: boolean;
	alt: boolean;
	ctrl: boolean;
	caret: number;
	text: string;
};

export type CriterionKeyAction =
	| { kind: "edit"; edit: CriteriaEdit; caret: CriterionCaret }
	| { kind: "focus"; index: number }
	| { kind: "collapse"; index: number; collapsed: boolean };
