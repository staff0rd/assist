import { afterEach, describe, expect, it, vi } from "vitest";
import { unlinkedDaemonSocket } from "../../../test/mocks/unlinkedDaemonSocket";
import { connectToDaemon } from "../../sessions/daemon/connectToDaemon";
import { startProposedRun } from "./startProposedRun";

vi.mock("../../sessions/daemon/connectToDaemon", () => ({
	connectToDaemon: vi.fn(),
}));
vi.mock("../../sessions/daemon/daemonLog", () => ({ daemonLog: vi.fn() }));

describe("startProposedRun", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it("warns it could not start the run when the node is unlinked", async () => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.mocked(connectToDaemon).mockResolvedValue(unlinkedDaemonSocket());
		const error = vi.spyOn(console, "error").mockImplementation(() => {});

		await startProposedRun(2078, {
			startOn: { node: "mac", cwd: "/repo" },
			yolo: true,
		});

		expect(error).toHaveBeenCalledWith(
			"Warning: could not start a backlog run session for a2078: No link to node mac",
		);
	});
});
