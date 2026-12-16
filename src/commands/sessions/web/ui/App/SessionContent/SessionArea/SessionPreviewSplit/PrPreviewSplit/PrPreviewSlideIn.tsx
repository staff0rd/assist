import Box from "@mui/material/Box";
import { SessionTextSizeTheme } from "../../../../SessionTextSizeTheme";
import { CoveredPane } from "./PrPreviewSlideIn/CoveredPane";
import { exitOnSlideOut } from "./PrPreviewSlideIn/exitOnSlideOut";
import type { PrPreviewSlideInProps } from "./PrPreviewSlideIn/PrPreviewSlideInProps";
import { StackedShowPane } from "./PrPreviewSlideIn/StackedShowPane";
import { TabbedPreviewPane } from "./PrPreviewSlideIn/TabbedPreviewPane";
import { useSlideInSx } from "./PrPreviewSlideIn/useSlideInSx";

export function PrPreviewSlideIn({
	rendered,
	placeholder,
	stackedShow,
	tabs,
	session,
	sessionId,
	cwd,
	sendInput,
	open,
	onExited,
	onDecision,
}: PrPreviewSlideInProps) {
	const sx = useSlideInSx(open);

	return (
		<Box
			aria-hidden={!open}
			data-preview-session-id={open ? sessionId : undefined}
			tabIndex={open ? -1 : undefined}
			onTransitionEnd={exitOnSlideOut(open, onExited)}
			sx={sx}
		>
			<SessionTextSizeTheme>
				{placeholder}
				{!placeholder && rendered && (
					<CoveredPane covered={stackedShow !== undefined}>
						<TabbedPreviewPane
							preview={rendered}
							tabs={tabs}
							session={session}
							sessionId={sessionId}
							cwd={cwd}
							sendInput={sendInput}
							onDecision={onDecision}
						/>
					</CoveredPane>
				)}
				{stackedShow && (
					<StackedShowPane
						show={stackedShow}
						session={session}
						sendInput={sendInput}
						onDecision={onDecision}
					/>
				)}
			</SessionTextSizeTheme>
		</Box>
	);
}
