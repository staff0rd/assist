import type { GrantProgress } from "./types";
import type { RaiseWindow } from "./windowRaiser";

export type RequestHooks = {
	raiseWindow?: RaiseWindow;
	onGrant?: (progress: GrantProgress) => void;
};
