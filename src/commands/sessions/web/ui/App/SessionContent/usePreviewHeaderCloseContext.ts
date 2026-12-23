import { createContext, useContext } from "react";

/** False where the X lives outside the header, as on the phone's cards. */
export const PreviewHeaderCloseContext = createContext(true);

export function usePreviewHeaderCloseContext(): boolean {
	return useContext(PreviewHeaderCloseContext);
}
