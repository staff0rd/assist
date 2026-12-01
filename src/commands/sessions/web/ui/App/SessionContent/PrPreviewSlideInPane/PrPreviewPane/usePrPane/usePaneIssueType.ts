import { useState } from "react";
import type { PreviewIssueTypes } from "../../../../../../../shared/SessionInfoBase";

export function usePaneIssueType(issueTypes: PreviewIssueTypes | undefined) {
	const [selected, setSelected] = useState<string | null>(
		issueTypes?.selected ?? null,
	);
	return { options: issueTypes?.options, selected, setSelected };
}

export type PaneIssueType = ReturnType<typeof usePaneIssueType>;
