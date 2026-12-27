import { createContext, useContext } from "react";

/** Shows the session's newest prompt, or the one that `promptId` names. */
export type ShowBrowserPrompt = (
	sessionId: string,
	promptId?: string,
) => Promise<void>;

export const ShowBrowserPromptContext = createContext<ShowBrowserPrompt>(
	async () => undefined,
);

export function useShowBrowserPrompt(): ShowBrowserPrompt {
	return useContext(ShowBrowserPromptContext);
}
