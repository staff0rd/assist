import { createContext, useContext } from "react";

export type PreviewCloseState = {
	/** What closing would discard, such as "2 comments". */
	unsent: string | undefined;
	/** The preview whose discard prompt is showing. */
	askingId: string | undefined;
	ask: (requestId: string | undefined) => void;
	report: (source: string, text: string | undefined) => void;
};

export const PreviewCloseContext = createContext<PreviewCloseState>({
	unsent: undefined,
	askingId: undefined,
	ask: () => {},
	report: () => {},
});

export function usePreviewCloseContext(): PreviewCloseState {
	return useContext(PreviewCloseContext);
}
