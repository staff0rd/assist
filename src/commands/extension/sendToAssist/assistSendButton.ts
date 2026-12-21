import { ensureAssistButtonStyles } from "./ensureAssistButtonStyles";
import type { AssistSendRequest } from "./isAssistSendMessage";
import { sendTargetToAssist } from "./sendTargetToAssist";
import { showAssistToast } from "./showAssistToast";
import { toggleSendPopover } from "./toggleSendPopover";
import { assistIcon } from "./assistIcon";
import type { AssistSendTarget } from "./popoverKind";

const LABEL = "assist";

export function assistSendButton(
	target: AssistSendTarget,
	title: string,
	placement: "comment" | "header" = "comment",
): HTMLButtonElement {
	ensureAssistButtonStyles();
	const button = document.createElement("button");
	button.type = "button";
	button.setAttribute("data-assist-send", "");
	button.className =
		placement === "header" ? "assist-send assist-send--header" : "assist-send";
	button.title = title;
	const label = document.createElement("span");
	label.textContent = LABEL;
	const icon = assistIcon();
	if (icon) button.append(icon);
	button.append(label);

	const send = async (request: AssistSendRequest) => {
		button.disabled = true;
		label.textContent = "sending…";
		const result = await sendTargetToAssist(target, request);
		showAssistToast(result.message, result.ok);
		button.disabled = false;
		label.textContent = LABEL;
	};

	button.addEventListener("mousedown", (event) => event.preventDefault());
	button.addEventListener("click", (event) => {
		event.preventDefault();
		event.stopPropagation();
		toggleSendPopover(button, placement, target, send);
	});
	return button;
}
