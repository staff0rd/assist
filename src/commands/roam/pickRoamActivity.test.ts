import { describe, expect, it } from "vitest";
import { pickRoamActivity, ROAM_ACTIVITY_ROTATE_MS } from "./pickRoamActivity";
import { roamActivityMessages } from "./roamActivityMessages";

describe("pickRoamActivity", () => {
	it("picks a message from the list when there is no previous pick", () => {
		const picked = pickRoamActivity(undefined, 1000, () => 0.5);

		const index = Math.floor(0.5 * roamActivityMessages.length);
		expect(picked).toEqual({ ...roamActivityMessages[index], pickedAt: 1000 });
	});

	it("keeps the previous pick within the rotation window", () => {
		const previous = { emoji: "🦆", title: "Rubber duck", pickedAt: 1000 };

		const picked = pickRoamActivity(
			previous,
			1000 + ROAM_ACTIVITY_ROTATE_MS - 1,
			() => 0,
		);

		expect(picked).toEqual(previous);
	});

	it("re-rolls once the rotation window has passed", () => {
		const previous = { emoji: "🦆", title: "Rubber duck", pickedAt: 1000 };
		const now = 1000 + ROAM_ACTIVITY_ROTATE_MS;

		const picked = pickRoamActivity(previous, now, () => 0);

		expect(picked).toEqual({ ...roamActivityMessages[0], pickedAt: now });
	});

	it("re-rolls when the previous pick is incomplete", () => {
		const picked = pickRoamActivity({ pickedAt: 1000 }, 1001, () => 0);

		expect(picked).toEqual({ ...roamActivityMessages[0], pickedAt: 1001 });
	});
});
