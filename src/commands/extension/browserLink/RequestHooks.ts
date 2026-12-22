import type { LocatePrompt } from "./openPrompts";
import type { GrantProgress } from "./types";
import type { RaiseWindow } from "./windowRaiser";

export type RequestHooks = {
	raiseWindow?: RaiseWindow;
	onGrant?: (progress: GrantProgress) => void;
	/** Remembers where this request's prompt is; returns a function that forgets it. */
	trackPrompt?: (locate: LocatePrompt) => () => void;
};
