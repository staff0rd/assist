import type { OpenPrompt } from "./openPrompts";
import type { GrantProgress, WindowOwner } from "./types";
import type { RaiseWindow } from "./windowRaiser";

export type RequestHooks = {
	/** Limits the request to this owner's window. */
	owner?: WindowOwner;
	/** Leaves its prompts open until the user answers them. */
	untilAnswered?: boolean;
	raiseWindow?: RaiseWindow;
	/** Runs before Firefox opens a window, which on macOS takes keyboard focus even when asked not to. */
	beforeOpening?: () => Promise<void>;
	onGrant?: (progress: GrantProgress) => void;
	/** Remembers this request's open prompt; returns a function that forgets it. */
	trackPrompt?: (prompt: OpenPrompt) => () => void;
};
