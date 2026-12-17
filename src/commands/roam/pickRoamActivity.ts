import {
	type RoamActivityMessage,
	roamActivityMessages,
} from "./roamActivityMessages";

export const ROAM_ACTIVITY_ROTATE_MS = 5 * 60 * 1000;

export type PickedRoamActivity = RoamActivityMessage & { pickedAt: number };

export function pickRoamActivity(
	previous: Partial<PickedRoamActivity> | undefined,
	now: number,
	random: () => number = Math.random,
): PickedRoamActivity {
	if (
		previous?.emoji &&
		previous.title &&
		typeof previous.pickedAt === "number" &&
		now - previous.pickedAt < ROAM_ACTIVITY_ROTATE_MS
	)
		return {
			emoji: previous.emoji,
			title: previous.title,
			pickedAt: previous.pickedAt,
		};
	const index = Math.floor(random() * roamActivityMessages.length);
	return { ...roamActivityMessages[index], pickedAt: now };
}
