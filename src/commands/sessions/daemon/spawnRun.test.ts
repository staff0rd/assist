import { expect, it, vi } from "vitest";
import { spawnPty } from "./spawnPty";
import { spawnRun } from "./spawnRun";

vi.mock("./spawnPty", () => ({ spawnPty: vi.fn() }));

it("names the run's session apart from the agent session id", () => {
	spawnRun({ name: "dev", sessionId: "7", args: ["--watch"], cwd: "/repo" });

	expect(spawnPty).toHaveBeenCalledWith(
		["assist", "run", "dev", "--watch"],
		"/repo",
		undefined,
		{ ASSIST_RUN_SESSION_ID: "7" },
	);
});
