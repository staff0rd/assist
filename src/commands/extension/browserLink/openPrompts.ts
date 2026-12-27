import type { PromptAnswer } from "./types";

/** A window of its own asking about a tab, or a panel shown in the tab. */
type PromptTarget = { windowId: number; overTabId: number } | { tabId: number };

export type OpenPrompt = {
	locate: () => PromptTarget | undefined;
	/** Answers the prompt from outside Firefox, or throws saying why it cannot. */
	answer?: (answer: PromptAnswer) => Promise<void>;
};

const byRequest = new Map<string, OpenPrompt>();

/** Each relay request's open prompt. */
export const openPrompts = {
	/** Returns a function that forgets the prompt. */
	add(requestId: string, prompt: OpenPrompt): () => void {
		byRequest.set(requestId, prompt);
		return () => {
			if (byRequest.get(requestId) === prompt) byRequest.delete(requestId);
		};
	},
	locate: (requestId: string): PromptTarget | undefined =>
		byRequest.get(requestId)?.locate(),
	answerer: (requestId: string): OpenPrompt["answer"] =>
		byRequest.get(requestId)?.answer,
};
