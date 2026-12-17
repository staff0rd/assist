import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RoamActivityState } from "./loadRoamActivityState";

const mocks = vi.hoisted(() => ({
	state: {} as RoamActivityState,
	callRoamApi: vi.fn(),
	saveRoamActivityState: vi.fn(),
}));

vi.mock("./postRoamActivity", () => ({ postRoamActivity: vi.fn() }));
vi.mock("./readRoamToken", () => ({ readRoamToken: () => "pat" }));
vi.mock("./resolveRoamUserId", () => ({
	resolveRoamUserId: async (_token: string, state: RoamActivityState) => state,
}));
vi.mock("./loadRoamActivityState", () => ({
	loadRoamActivityState: () => mocks.state,
}));
vi.mock("./saveRoamActivityState", () => ({
	saveRoamActivityState: mocks.saveRoamActivityState,
}));
vi.mock("./callRoamApi", () => ({ callRoamApi: mocks.callRoamApi }));

import { ROAM_ACTIVITY_ROTATE_MS } from "./pickRoamActivity";
import { showActivity } from "./showActivity";

const owner = { tokenFingerprint: "fp", userId: "u1" };
const duck = { emoji: "🦆", title: "Rubber duck" };

describe("showActivity", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.callRoamApi.mockResolvedValue({});
	});

	it("does not call Roam while the current pick is fresh", async () => {
		mocks.state = { ...owner, activity: { ...duck, pickedAt: Date.now() } };

		await showActivity();

		expect(mocks.callRoamApi).not.toHaveBeenCalled();
		expect(mocks.saveRoamActivityState).not.toHaveBeenCalled();
	});

	it("sets and saves a new pick once the current one is stale", async () => {
		mocks.state = {
			...owner,
			activity: { ...duck, pickedAt: Date.now() - ROAM_ACTIVITY_ROTATE_MS },
		};

		await showActivity();

		expect(mocks.callRoamApi).toHaveBeenCalledWith(
			"pat",
			"user.activity.set",
			expect.objectContaining({ userId: "u1" }),
		);
		expect(mocks.saveRoamActivityState).toHaveBeenCalledWith(
			expect.objectContaining({ ...owner, activity: expect.any(Object) }),
		);
	});

	it("sets an activity when none is saved", async () => {
		mocks.state = { ...owner };

		await showActivity();

		expect(mocks.callRoamApi).toHaveBeenCalledTimes(1);
	});

	it("drops the pick when the set fails so the next call retries", async () => {
		mocks.state = { ...owner };
		mocks.callRoamApi.mockResolvedValue(undefined);

		await showActivity();

		expect(mocks.saveRoamActivityState).toHaveBeenCalledWith(owner);
	});
});
