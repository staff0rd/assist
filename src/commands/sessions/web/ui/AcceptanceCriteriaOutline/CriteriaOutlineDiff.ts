import type { CriteriaDiff } from "../diffCriteria/CriteriaDiff";
import type { CriteriaEdit } from "./CriteriaEdit";
import type { useCriterionCollapse } from "./useCriteriaOutline/useCriterionCollapse";

export type CriteriaOutlineDiff = Pick<CriteriaDiff, "changes" | "removed"> & {
	/** Off while the pane shows the result, when edits are still followed. */
	shown: boolean;
	collapse: ReturnType<typeof useCriterionCollapse>;
	onEdit: (edit: CriteriaEdit) => void;
	restore: (old: number) => CriteriaEdit;
};
