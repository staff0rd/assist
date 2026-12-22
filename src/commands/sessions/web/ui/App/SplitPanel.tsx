import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import { exitOnSlideOut } from "./SplitPanel/exitOnSlideOut";
import { PanelLayers } from "./SplitPanel/PanelLayers";
import { slideInSx } from "./SplitPanel/slideInSx";
import type { SplitPanelSource } from "./SplitPanel/SplitPanelSource";
import { splitContainerSx } from "./SplitPanel/splitContainerSx";
import { SplitTerminalColumn } from "./SplitPanel/SplitTerminalColumn";
import { SplitPanelContext } from "./SplitPanel/useSplitPanelContext";
import { usePanelStack } from "./SplitPanel/usePanelStack";
import { useRetainedContent } from "./SplitPanel/useRetainedContent";
import { useSplitLayout } from "./SplitPanel/useSplitLayout";

/** The one half/full side panel beside (or, in narrow windows, under) the
 * terminal, showing the newest of `sources` with the rest kept underneath. */
export function SplitPanel({
	sources,
	children,
}: {
	sources: [SplitPanelSource, ...SplitPanelSource[]];
	children: ReactNode;
}) {
	const { active, open: layers, top } = usePanelStack(sources);
	const { open, rendered, onExited } = useRetainedContent(
		top ? <PanelLayers layers={layers} topKey={top.key} /> : null,
	);
	const { containerRef, width } = useSplitLayout(
		active.mode,
		active.onToggleMode,
		rendered !== null,
	);

	return (
		<Box ref={containerRef} sx={splitContainerSx(width.stacked)}>
			<SplitTerminalColumn
				open={open}
				full={width.full}
				stacked={width.stacked}
				flipping={width.flipping}
			>
				{children}
			</SplitTerminalColumn>
			<SplitPanelContext.Provider value={width}>
				<Box
					aria-hidden={!open}
					{...(open ? active.regionProps : undefined)}
					tabIndex={open ? -1 : undefined}
					onTransitionEnd={exitOnSlideOut(open, onExited)}
					sx={{
						...slideInSx(open, width.full, width.stacked, width.flipping),
						overflow: "hidden",
					}}
				>
					{rendered}
				</Box>
			</SplitPanelContext.Provider>
		</Box>
	);
}
