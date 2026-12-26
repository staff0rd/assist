import type { LocatePrompt } from "./openPrompts";
import type { GrantProgress, WindowOwner } from "./types";
import type { RaiseWindow } from "./windowRaiser";

export type RequestHooks = {
	/** Limits the request to this owner's window. */
	owner?: WindowOwner;
	raiseWindow?: RaiseWindow;
	/** Runs before Firefox opens a window, which on macOS takes keyboard focus even when asked not to. */
	beforeOpening?: () => Promise<void>;
	onGrant?: (progress: GrantProgress) => void;
	/** Remembers where this request's prompt is; returns a function that forgets it. */
	trackPrompt?: (locate: LocatePrompt) => () => void;
};
