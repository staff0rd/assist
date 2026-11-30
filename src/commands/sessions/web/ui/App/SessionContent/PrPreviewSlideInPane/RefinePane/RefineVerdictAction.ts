import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";

export type RefineVerdictAction = (
	index: number,
	text: string,
	verdict: RefineVerdict | null,
	note?: string,
) => void;
