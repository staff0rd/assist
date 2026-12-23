import { usePreviewCloseContext } from "./usePreviewCloseContext";

/** The X's behaviour: close at once, or ask first when text would be lost. */
export function usePreviewClosePrompt(requestId: string, onClose: () => void) {
	const { unsent, askingId, ask } = usePreviewCloseContext();
	return {
		requestClose: () => (unsent ? ask(requestId) : onClose()),
		prompt:
			unsent && askingId === requestId
				? {
						unsent,
						onKeep: () => ask(undefined),
						onDiscard: () => {
							ask(undefined);
							onClose();
						},
					}
				: undefined,
	};
}
