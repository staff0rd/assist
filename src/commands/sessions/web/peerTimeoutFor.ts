import { SUBMIT_SIGNIN_PATH } from "../../extension/browserLink/types";
import { peerTimeoutMs } from "./peerTimeoutMs";

const TIMEOUTS_MS: Record<string, number> = {
	"/api/self-update": 600_000,
	// why: longer than the peer waits for Firefox, so the peer's own answer arrives first
	[SUBMIT_SIGNIN_PATH]: 70_000,
};

export function peerTimeoutFor(pathname: string): number {
	return TIMEOUTS_MS[pathname] ?? peerTimeoutMs;
}
