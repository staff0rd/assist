import type { ComponentProps } from "react";
import { pasteAndSubmit } from "../../../../../../shared/pasteAndSubmit";
import { StartupTerminal } from "../StartupTerminal";
import { LiveTranscriptArea } from "../LiveTranscriptArea";
import { startupTerminalView } from "../startupTerminalView";
import { TranscriptCommentLayer } from "../TranscriptCommentLayer";
import { tooVerboseMessage } from "../tooVerboseMessage";

export type SdkTranscriptBodyProps = Pick<
	ComponentProps<typeof LiveTranscriptArea>,
	"session" | "liveTranscripts" | "fetchSessionTranscript"
> & { sendInput: (sessionId: string, data: string) => void };

export function SdkTranscriptBody({
	sendInput,
	...transcript
}: SdkTranscriptBodyProps) {
	const { session } = transcript;
	const startup = startupTerminalView(session);
	if (startup) return <StartupTerminal key={session.id} {...startup} />;
	return (
		<LiveTranscriptArea
			{...transcript}
			onTooVerbose={(text, isLast) =>
				pasteAndSubmit(sendInput, session.id, tooVerboseMessage(text, isLast))
			}
			commentLayer={(content) => (
				<TranscriptCommentLayer session={session} sendInput={sendInput}>
					{content}
				</TranscriptCommentLayer>
			)}
		/>
	);
}
