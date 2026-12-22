import type { ComponentProps } from "react";
import { pasteAndSubmit } from "../../../../../../shared/pasteAndSubmit";
import { InstallTerminal } from "../InstallTerminal";
import { LiveTranscriptArea } from "../LiveTranscriptArea";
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
	if (session.seeding && session.seedingInstall)
		return (
			<InstallTerminal
				key={session.id}
				label={session.seeding}
				install={session.seedingInstall}
			/>
		);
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
