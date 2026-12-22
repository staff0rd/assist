import { isMainFrame } from "./isMainFrame";

// why: minted afresh by each embedded document, so a ref from before a reload never names an element of the page that replaced it
export const pageRefLabel = isMainFrame()
	? ""
	: Math.random().toString(36).slice(2, 7);
