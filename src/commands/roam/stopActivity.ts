import { callRoamApi } from "./callRoamApi";
import { postRoamActivity } from "./postRoamActivity";
import { readRoamToken } from "./readRoamToken";
import { resolveRoamUserId } from "./resolveRoamUserId";
import { roamActivityExternalId } from "./roamActivityExternalId";
import { loadRoamActivityState } from "./loadRoamActivityState";
import { saveRoamActivityState } from "./saveRoamActivityState";

export async function stopActivity(): Promise<void> {
	postRoamActivity("claude-code", "stop");
	postRoamActivity("pi", "agent-end");

	const token = readRoamToken();
	if (!token) return;

	const previous = loadRoamActivityState();
	const resolved = await resolveRoamUserId(token, previous);
	if (!resolved?.userId) return;
	const { tokenFingerprint, userId } = resolved;
	saveRoamActivityState({ tokenFingerprint, userId });

	await callRoamApi(token, "user.activity.clear", {
		userId,
		externalId: roamActivityExternalId,
	});
}
