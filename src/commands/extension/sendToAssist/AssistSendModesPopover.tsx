import { useState } from "react";
import { AssistPopover } from "./AssistPopover";
import { AssistRepoPicker } from "./AssistRepoPicker";
import { CopyLinkButton } from "./CopyLinkButton";
import type { AssistSendRequest } from "./isAssistSendMessage";
import { sendModeRequest, sendModes } from "./sendModeRequest";
import { type CopyLink, useCopyLink } from "./useCopyLink";

const copyLinkFooter = {
	busy: "Finding the Message-ID…",
	hint: "Ctrl+C with no instructions copies the link · Esc to close",
};

export function AssistSendModesPopover({
	pickRepo,
	send,
	dismiss,
	copyLink,
}: {
	pickRepo: boolean;
	send: (request: AssistSendRequest) => void;
	dismiss: (restoreFocus: boolean) => void;
	copyLink?: CopyLink;
}) {
	const [repo, setRepo] = useState("");
	const { copy, copying } = useCopyLink(
		pickRepo ? copyLink : undefined,
		dismiss,
	);
	return (
		<AssistPopover
			buttons={sendModes.map(({ label }) => label)}
			busy={copying}
			copyWhenEmpty={copy}
			footerText={copy && copyLinkFooter}
			trailingButton={
				copy && <CopyLinkButton busy={copying} onClick={() => void copy()} />
			}
			onSend={(instructions, button) => {
				const request = sendModeRequest(instructions, button, pickRepo, repo);
				if (!request) return;
				dismiss(false);
				send(request);
			}}
			onClose={dismiss}
		>
			{pickRepo && <AssistRepoPicker value={repo} onChange={setRepo} />}
		</AssistPopover>
	);
}
