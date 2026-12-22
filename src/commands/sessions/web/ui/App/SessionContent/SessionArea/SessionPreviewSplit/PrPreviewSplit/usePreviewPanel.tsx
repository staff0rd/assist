import { useCallback } from "react";
import { panelKey } from "../../../../SplitPanel/panelKey";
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
	const newest = tabs?.previews[0]?.requestId ?? preview?.requestId;
	return {
		key: panelKey("preview", pane.sessionId),
		openKey: placeholder !== undefined ? "placeholder" : newest,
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
