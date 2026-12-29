/** Tells a site prompt from a script approval, for extensions that send only the words. Those can still ask for screenshots. */
export const asksForGrant = (wants: string): boolean =>
	wants.startsWith("act on ") || wants === "take screenshots";
