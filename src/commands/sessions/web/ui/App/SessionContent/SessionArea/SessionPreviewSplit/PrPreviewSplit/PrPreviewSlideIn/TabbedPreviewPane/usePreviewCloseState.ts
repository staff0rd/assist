import { useCallback, useMemo, useState } from "react";
import type { PreviewCloseState } from "../../../../../usePreviewCloseContext";

export function usePreviewCloseState(): PreviewCloseState {
	const [askingId, setAskingId] = useState<string | undefined>();
	const [texts, setTexts] = useState<Record<string, string>>({});

	const report = useCallback((source: string, text: string | undefined) => {
		setTexts((prev) => {
			if (prev[source] === text) return prev;
			const { [source]: _, ...rest } = prev;
			return text ? { ...rest, [source]: text } : rest;
		});
	}, []);

	return useMemo(
		() => ({
			unsent: [...new Set(Object.values(texts))].join(" and ") || undefined,
			askingId,
			ask: setAskingId,
			report,
		}),
		[texts, askingId, report],
	);
}
