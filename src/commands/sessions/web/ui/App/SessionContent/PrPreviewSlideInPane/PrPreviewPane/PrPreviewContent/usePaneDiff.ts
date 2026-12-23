import type { usePrPane } from "../usePrPane";
import { useCriteriaDiff } from "./useCriteriaDiff";
import { usePreviewDiff } from "./usePreviewDiff";
import { usePreviousParts } from "./usePreviousParts";

/** The pane's text around its criteria, and what changed in each. */
export function usePaneDiff({
	body,
	criteria,
	previousBody,
	contentRef,
}: ReturnType<typeof usePrPane>) {
	const outline = criteria?.kind === "outline" ? criteria : undefined;
	const text = criteria
		? { content: criteria.before, trailing: criteria.after }
		: { content: body };
	const criteriaDiff = useCriteriaDiff(previousBody, outline?.items);
	const diff = usePreviewDiff(
		usePreviousParts(previousBody, outline !== undefined),
		text,
		contentRef,
		criteriaDiff,
	);
	const outlineDiff = criteriaDiff && {
		...criteriaDiff,
		shown: diff?.view === "changes",
	};
	return { text, diff, outlineDiff };
}
