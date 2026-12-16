import Box from "@mui/material/Box";
import { SessionTextSizeTheme } from "../../../../SessionTextSizeTheme";
import { exitOnSlideOut } from "./PrPreviewSlideIn/exitOnSlideOut";
import type { PrPreviewSlideInProps } from "./PrPreviewSlideIn/PrPreviewSlideInProps";
import { TabbedPreviewPane } from "./PrPreviewSlideIn/TabbedPreviewPane";
import { useSlideInSx } from "./PrPreviewSlideIn/useSlideInSx";

export function PrPreviewSlideIn({
	rendered,
	placeholder,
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
					<TabbedPreviewPane
						preview={rendered}
						tabs={tabs}
						session={session}
						sessionId={sessionId}
						cwd={cwd}
						sendInput={sendInput}
						onDecision={onDecision}
					/>
				)}
			</SessionTextSizeTheme>
		</Box>
	);
}
