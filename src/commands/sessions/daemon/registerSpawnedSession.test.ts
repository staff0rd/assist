import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";

const yoloEnabled = vi.fn();
vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => yoloEnabled() }));
vi.mock("./wirePtyEvents", () => ({ wirePtyEvents: () => {} }));
vi.mock("./wireSessionWatchers", () => ({ wireSessionWatchers: () => {} }));
vi.mock("./startSessionTitleGeneration", () => ({
	startSessionTitleGeneration: () => {},
}));
vi.mock("./daemonLog", () => ({ daemonLog: () => {} }));

import { registerSpawnedSession } from "./registerSpawnedSession";
import { sessionYolo } from "./sessionYolo";
import { spawnContextFrom } from "./spawnContextFrom";

function launch(message: Record<string, unknown>) {
	const session = makeSession({ id: "9", cwd: "/r" });
	registerSpawnedSession(
		session,
		new Map(),
		new Set(),
		() => {},
		() => {},
		spawnContextFrom(message),
	);
	return session;
}

beforeEach(() => yoloEnabled.mockReset());

describe("registerSpawnedSession", () => {
	it.each([true, false])(
		"starts a session with the yolo %s sent at launch over the opposite repo config",
		(yolo) => {
			yoloEnabled.mockReturnValue(!yolo);
			expect(sessionYolo(launch({ yolo }))).toBe(yolo);
		},
	);

	it.each([true, false])(
		"follows the repo config (%s) when the launch says nothing",
		(config) => {
			yoloEnabled.mockReturnValue(config);
			expect(sessionYolo(launch({}))).toBe(config);
		},
	);
});
