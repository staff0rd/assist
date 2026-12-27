/** Tells a site or screenshot prompt from a script approval, for extensions that send only the words. */
export const asksForGrant = (wants: string): boolean =>
	wants.startsWith("act on ") || wants === "take screenshots";
