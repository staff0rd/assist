import { useCallback } from "react";
import type { SplitPanelSource } from "../../../../SplitPanel/SplitPanelSource";
import {
	togglePreviewWidthMode,
	usePreviewWidthMode,
} from "../../../../usePreviewWidthMode";
import { PrPreviewSlideIn } from "./PrPreviewSlideIn";
import type { PrPreviewSplitProps } from "./PrPreviewSplitProps";

export function usePreviewPanel({
	preview,
	tabs,
	placeholder,
	...pane
}: Omit<PrPreviewSplitProps, "children">): SplitPanelSource {
	const sessionId = pane.sessionId ?? "";
	const mode = usePreviewWidthMode(sessionId);
	const onToggleMode = useCallback(
		() => togglePreviewWidthMode(sessionId),
		[sessionId],
	);
	const open = preview !== null || placeholder !== undefined;
	return {
		content: open ? (
			<PrPreviewSlideIn
				rendered={preview}
				placeholder={placeholder}
				tabs={preview ? tabs : undefined}
				{...pane}
			/>
		) : null,
		mode,
		onToggleMode,
		regionProps: { "data-preview-session-id": pane.sessionId },
	};
}
