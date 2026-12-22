import { createContext, useContext } from "react";

export type ShowBrowserPrompt = (sessionId: string) => Promise<void>;

export const ShowBrowserPromptContext = createContext<ShowBrowserPrompt>(
	async () => undefined,
);

export function useShowBrowserPrompt(): ShowBrowserPrompt {
	return useContext(ShowBrowserPromptContext);
}
