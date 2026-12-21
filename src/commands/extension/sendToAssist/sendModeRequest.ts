import type { GithubAssistMode } from "../../../shared/githubAssistModes";
import type { AssistSendRequest } from "./isAssistSendMessage";
import { showAssistToast } from "./showAssistToast";

export const sendModes: { label: string; mode?: GithubAssistMode }[] = [
	{ label: "Prompt" },
	{ label: "Draft", mode: "draft" },
	{ label: "Bug", mode: "bug" },
];

export function sendModeRequest(
	instructions: string,
	button: number,
	pickRepo: boolean,
	repo: string,
): AssistSendRequest | undefined {
	if (pickRepo && !repo) {
		showAssistToast("Pick a repo to start the assist session in", false);
		return undefined;
	}
	const { mode } = sendModes[button];
	return {
		instructions: instructions || undefined,
		...(mode && { mode }),
		...(pickRepo && { repo }),
	};
}
