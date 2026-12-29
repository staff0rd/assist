import type { PromptAnswer, SigninValues } from "./types";

/** A window of its own asking about a tab, or a panel shown in the tab. */
type PromptTarget = { windowId: number; overTabId: number } | { tabId: number };

export type OpenPrompt = {
	locate: () => PromptTarget | undefined;
	/** Answers the prompt from outside Firefox, or throws saying why it cannot. */
	answer?: (answer: PromptAnswer) => Promise<void>;
	/** Fills and submits the sign-in form it asks about, or throws saying why it cannot. What follows is reported as the prompt's progress. */
	submit?: (values: SigninValues) => Promise<void>;
};

const byRequest = new Map<string, OpenPrompt>();

const byLink = new Map<string, WebSocket>();

/** Each relay request's open prompt. */
export const openPrompts = {
	/** Returns a function that forgets the prompt. One given its link closes when that link does. */
	add(requestId: string, prompt: OpenPrompt, link?: WebSocket): () => void {
		byRequest.set(requestId, prompt);
		if (link) byLink.set(requestId, link);
		return () => {
			if (byRequest.get(requestId) !== prompt) return;
			byRequest.delete(requestId);
			byLink.delete(requestId);
		};
	},
	// why: nobody is left to take the result, so a later answer must not run the command
	closeOn(link: WebSocket): void {
		for (const [requestId, from] of byLink)
			if (from === link)
				void byRequest
					.get(requestId)
					?.answer?.("close")
					.catch(() => undefined);
	},
	locate: (requestId: string): PromptTarget | undefined =>
		byRequest.get(requestId)?.locate(),
	answerer: (requestId: string): OpenPrompt["answer"] =>
		byRequest.get(requestId)?.answer,
	submitter: (requestId: string): OpenPrompt["submit"] =>
		byRequest.get(requestId)?.submit,
};
