import Box from "@mui/material/Box";
import type { DiffPanelMode } from "../toggleDiffPanel";
import type { SplitPanelSource } from "./SplitPanelSource";
import {
	SplitPanelContext,
	useSplitPanelContext,
} from "./useSplitPanelContext";

const shownSx = { flex: 1, minWidth: 0, minHeight: 0, display: "flex" };

/** A buried layer keeps its own width relative to the shown one, so its layout
 * and scroll position are untouched until it comes back. */
function buriedSize(own: DiffPanelMode, shown: DiffPanelMode) {
	if (own === shown) return "100%";
	return own === "full" ? "200%" : "50%";
}

function buriedSx(own: DiffPanelMode, shown: DiffPanelMode, stacked: boolean) {
	const size = buriedSize(own, shown);
	return {
		position: "absolute",
		top: 0,
		left: 0,
		display: "flex",
		visibility: "hidden",
		...(stacked ? { right: 0, height: size } : { bottom: 0, width: size }),
	} as const;
}

/** Every open panel stays mounted in source order; only `topKey` shows. */
export function PanelLayers({
	layers,
	topKey,
}: {
	layers: SplitPanelSource[];
	topKey: string;
}) {
	const width = useSplitPanelContext();
	return layers.map((layer) => {
		const shown = layer.key === topKey;
		return (
			<Box
				key={layer.key}
				inert={!shown}
				sx={
					shown
						? shownSx
						: buriedSx(layer.mode, width.mode, width.stacked ?? false)
				}
			>
				<SplitPanelContext.Provider
					value={{
						...width,
						mode: layer.mode,
						full: layer.mode === "full",
						onToggleMode: layer.onToggleMode,
					}}
				>
					{layer.content}
				</SplitPanelContext.Provider>
			</Box>
		);
	});
}
