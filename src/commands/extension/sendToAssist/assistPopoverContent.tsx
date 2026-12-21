import type { ReactNode } from "react";
import { AssistReviewMenu } from "./AssistReviewMenu";
import { AssistSendModesPopover } from "./AssistSendModesPopover";
import type { CopyLink } from "./useCopyLink";
import type { AssistSendRequest } from "./isAssistSendMessage";

export type AssistPopoverKind =
	| "instructions"
	| "link"
	| "review"
	| "azure-devops-review";

export function assistPopoverContent(
	kind: AssistPopoverKind,
	{
		send,
		dismiss,
		copyLink,
	}: {
		send: (request: AssistSendRequest) => void;
		dismiss: (restoreFocus: boolean) => void;
		copyLink?: CopyLink;
	},
): ReactNode {
	if (kind === "review" || kind === "azure-devops-review")
		return (
			<AssistReviewMenu
				actionsOnly={kind === "azure-devops-review"}
				onPick={(args) => {
					dismiss(false);
					send({ args });
				}}
				onPrompt={(instructions) => {
					dismiss(false);
					send({ instructions: instructions || undefined });
				}}
				onClose={dismiss}
			/>
		);
	return (
		<AssistSendModesPopover
			pickRepo={kind === "link"}
			send={send}
			dismiss={dismiss}
			copyLink={copyLink}
		/>
	);
}
