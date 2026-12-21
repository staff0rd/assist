import { assistPopoverContent } from "./assistPopoverContent";
import { copyTargetLink } from "./copyTargetLink";
import type { AssistSendRequest } from "./isAssistSendMessage";
import { type AssistSendTarget, popoverKind } from "./popoverKind";
import { toggleAssistPopover } from "./toggleAssistPopover";

export function toggleSendPopover(
	button: HTMLButtonElement,
	placement: "comment" | "header",
	target: AssistSendTarget,
	send: (request: AssistSendRequest) => void,
): void {
	const copyLink =
		typeof target === "function"
			? undefined
			: () => copyTargetLink(target.link);
	toggleAssistPopover(button, (dismiss) =>
		assistPopoverContent(popoverKind(placement, target), {
			send,
			dismiss,
			copyLink,
		}),
	);
}
