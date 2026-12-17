import { createHash } from "node:crypto";
import { callRoamApi } from "./callRoamApi";
import type { RoamActivityState } from "./loadRoamActivityState";

function fingerprint(token: string): string {
	return createHash("sha256").update(token).digest("hex").slice(0, 16);
}

export async function resolveRoamUserId(
	token: string,
	state: RoamActivityState,
): Promise<RoamActivityState | undefined> {
	const tokenFingerprint = fingerprint(token);
	if (state.userId && state.tokenFingerprint === tokenFingerprint) return state;
	const info = (await callRoamApi(token, "token.info")) as
		| { user?: { id?: string } }
		| undefined;
	const userId = info?.user?.id;
	if (!userId) return undefined;
	return { tokenFingerprint, userId };
}
