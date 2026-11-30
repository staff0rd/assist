import { useMemo } from "react";
import { initialRefinePane } from "./initialRefinePane";
import { parseRefinePreview } from "./parseRefinePreview";
import { refinePaneKey } from "./refinePaneKey";

export function useInitialRefinePane(body: string) {
	return useMemo(() => {
		const parsed = parseRefinePreview(body);
		const key = refinePaneKey(body);
		return { key, epic: parsed.epic, ...initialRefinePane(parsed, key) };
	}, [body]);
}
