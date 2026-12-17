import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
	callRoamApi: vi.fn(),
	saveRoamActivityState: vi.fn(),
}));

vi.mock("./postRoamActivity", () => ({ postRoamActivity: vi.fn() }));
vi.mock("./readRoamToken", () => ({ readRoamToken: () => "pat" }));
vi.mock("./resolveRoamUserId", () => ({
	resolveRoamUserId: async () => ({
		tokenFingerprint: "fp",
		userId: "u1",
		activity: { emoji: "🦆", title: "Rubber duck", pickedAt: Date.now() },
	}),
}));
vi.mock("./loadRoamActivityState", () => ({
	loadRoamActivityState: () => ({}),
}));
vi.mock("./saveRoamActivityState", () => ({
	saveRoamActivityState: mocks.saveRoamActivityState,
}));
vi.mock("./callRoamApi", () => ({ callRoamApi: mocks.callRoamApi }));

import { stopActivity } from "./stopActivity";

describe("stopActivity", () => {
	it("clears the activity and forgets the pick so the next show sets it again", async () => {
		await stopActivity();

		expect(mocks.callRoamApi).toHaveBeenCalledWith(
			"pat",
			"user.activity.clear",
			{
				userId: "u1",
				externalId: "assist:agent-activity",
			},
		);
		expect(mocks.saveRoamActivityState).toHaveBeenCalledWith({
			tokenFingerprint: "fp",
			userId: "u1",
		});
	});
});
