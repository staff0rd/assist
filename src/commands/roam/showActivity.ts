import { callRoamApi } from "./callRoamApi";
import { pickRoamActivity } from "./pickRoamActivity";
import { postRoamActivity } from "./postRoamActivity";
import { readRoamToken } from "./readRoamToken";
import { resolveRoamUserId } from "./resolveRoamUserId";
import { roamActivityExternalId } from "./roamActivityExternalId";
import { loadRoamActivityState } from "./loadRoamActivityState";
import { saveRoamActivityState } from "./saveRoamActivityState";

export async function showActivity(): Promise<void> {
	postRoamActivity("claude-code", "post-tool-use");
	postRoamActivity("pi", "agent-start");

	const token = readRoamToken();
	if (!token) return;

	const previous = loadRoamActivityState();
	const resolved = await resolveRoamUserId(token, previous);
	if (!resolved?.userId) return;

	const kept = resolved === previous ? previous.activity : undefined;
	const activity = pickRoamActivity(kept, Date.now());
	if (activity.pickedAt === kept?.pickedAt) return;

	const sent = await callRoamApi(token, "user.activity.set", {
		userId: resolved.userId,
		externalId: roamActivityExternalId,
		display: { emoji: activity.emoji, title: activity.title },
	});
	const { tokenFingerprint, userId } = resolved;
	saveRoamActivityState(
		sent
			? { tokenFingerprint, userId, activity }
			: { tokenFingerprint, userId },
	);
}
