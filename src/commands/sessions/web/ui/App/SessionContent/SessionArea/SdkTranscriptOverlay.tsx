import Box from "@mui/material/Box";
import { useRef } from "react";
import type { InterruptSession } from "./LiveTranscriptArea";
import { SdkComposer } from "./SdkComposer";
import {
	SdkTranscriptBody,
	type SdkTranscriptBodyProps,
} from "./SdkTranscriptOverlay/SdkTranscriptBody";
import { useFocusOnEmptyClick } from "./SdkTranscriptOverlay/useFocusOnEmptyClick";

const overlaySx = {
	position: "absolute",
	inset: 0,
	zIndex: 1,
	display: "flex",
	flexDirection: "column",
	bgcolor: "background.default",
} as const;

const transcriptSx = { flex: 1, minHeight: 0, display: "flex" } as const;

export function SdkTranscriptOverlay({
	interruptSession,
	...body
}: SdkTranscriptBodyProps & { interruptSession: InterruptSession }) {
	const composerRef = useRef<HTMLTextAreaElement | null>(null);
	const focusOnEmpty = useFocusOnEmptyClick(composerRef);
	return (
		<Box sx={overlaySx} {...focusOnEmpty}>
			<Box sx={transcriptSx}>
				<SdkTranscriptBody {...body} />
			</Box>
			<SdkComposer
				key={body.session.id}
				session={body.session}
				sendInput={body.sendInput}
				interruptSession={interruptSession}
				inputRef={composerRef}
			/>
		</Box>
	);
}
