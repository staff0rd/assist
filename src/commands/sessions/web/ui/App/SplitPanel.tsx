import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import { exitOnSlideOut } from "./SplitPanel/exitOnSlideOut";
import { slideInSx } from "./SplitPanel/slideInSx";
import type { SplitPanelSource } from "./SplitPanel/SplitPanelSource";
import { splitContainerSx } from "./SplitPanel/splitContainerSx";
import { SplitTerminalColumn } from "./SplitPanel/SplitTerminalColumn";
import { SplitPanelContext } from "./SplitPanel/useSplitPanelContext";
import { useRetainedContent } from "./SplitPanel/useRetainedContent";
import { useSplitLayout } from "./SplitPanel/useSplitLayout";

/** The one half/full side panel beside (or, in narrow windows, under) the terminal. */
export function SplitPanel({
	content,
	mode,
	onToggleMode,
	regionProps,
	children,
}: SplitPanelSource & { children: ReactNode }) {
	const { open, rendered, onExited } = useRetainedContent(content);
	const { containerRef, width } = useSplitLayout(
		mode,
		onToggleMode,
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
					{...(open ? regionProps : undefined)}
					tabIndex={open ? -1 : undefined}
					onTransitionEnd={exitOnSlideOut(open, onExited)}
					sx={slideInSx(open, width.full, width.stacked, width.flipping)}
				>
					{rendered}
				</Box>
			</SplitPanelContext.Provider>
		</Box>
	);
}
