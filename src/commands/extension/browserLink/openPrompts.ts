/** A window of its own asking about a tab, or a panel shown in the tab. */
type PromptTarget = { windowId: number; overTabId: number } | { tabId: number };

export type LocatePrompt = () => PromptTarget | undefined;

const byRequest = new Map<string, LocatePrompt>();

/** Where each relay request's open prompt is shown. */
export const openPrompts = {
	/** Returns a function that forgets the prompt. */
	add(requestId: string, locate: LocatePrompt): () => void {
		byRequest.set(requestId, locate);
		return () => {
			if (byRequest.get(requestId) === locate) byRequest.delete(requestId);
		};
	},
	locate: (requestId: string): PromptTarget | undefined =>
		byRequest.get(requestId)?.(),
};
