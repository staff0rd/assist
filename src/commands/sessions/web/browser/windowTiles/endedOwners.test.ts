import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestDaemonReply } from "../../../daemon/requestDaemonReply";
import { endedOwners } from "./endedOwners";

vi.mock("../../../daemon/requestDaemonReply", () => ({
	requestDaemonReply: vi.fn(),
}));
vi.mock("../../../daemon/readDaemonPidFile", () => ({
	readDaemonPidFile: () => 88,
}));

describe("endedOwners", () => {
	beforeEach(() => {
		vi.mocked(requestDaemonReply)
			.mockReset()
			.mockResolvedValue({
				sessions: [
					{ id: "1", status: "running" },
					{ id: "2", status: "done" },
					{ id: "3", status: "stopped" },
					{ id: "4", status: "running", node: "laptop" },
				],
			});
	});

	it("finds sessions that are done, dismissed or from an earlier daemon", async () => {
		const owners = ["88-1", "88-2", "88-3", "88-4", "88-5", "77-1"];
		expect([...(await endedOwners(owners))]).toEqual([
			"88-2",
			"88-4",
			"88-5",
			"77-1",
		]);
	});

	it("never counts windows used outside a daemon session as ended", async () => {
		const owners = ["shared", "terminal-12", "no-daemon-12"];
		expect((await endedOwners(owners)).size).toBe(0);
		expect(requestDaemonReply).not.toHaveBeenCalled();
	});

	it("counts none as ended when the daemon does not answer", async () => {
		vi.mocked(requestDaemonReply).mockResolvedValue(undefined);
		expect((await endedOwners(["88-2"])).size).toBe(0);
	});
});
