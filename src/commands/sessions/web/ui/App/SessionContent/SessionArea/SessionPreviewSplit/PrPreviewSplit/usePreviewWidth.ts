import { useMemo } from "react";
import type { PrPreview } from "../../../../../../../shared/SessionInfoBase";
import {
	setPreviewWidthMode,
	usePreviewWidthMode,
} from "../../../../usePreviewWidthMode";

export function usePreviewWidth(
	sessionId: string,
	rendered: PrPreview | null,
	stacked: boolean,
	flipping: boolean,
) {
	const mode = usePreviewWidthMode(sessionId);
	const full = mode === "full" && rendered !== null;
	return useMemo(
		() => ({
			mode,
			full,
			stacked,
			flipping,
			onToggleMode: () =>
				setPreviewWidthMode(sessionId, full ? "half" : "full"),
		}),
		[sessionId, mode, full, stacked, flipping],
	);
}
