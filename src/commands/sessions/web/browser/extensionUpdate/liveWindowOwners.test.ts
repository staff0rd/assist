import { expect, it, vi } from "vitest";
import { requestDaemonReply } from "../../../daemon/requestDaemonReply";
import { liveWindowOwners } from "./liveWindowOwners";

vi.mock("../../../daemon/requestDaemonReply", () => ({
	requestDaemonReply: vi.fn(),
}));
vi.mock("../../../daemon/windowOwners", () => ({
	windowOwners: { of: (id: string) => (id === "1" ? "77-9" : `88-${id}`) },
}));

it("names each local session once, by the owner it had before a daemon restart", async () => {
	vi.mocked(requestDaemonReply).mockResolvedValue({
		sessions: [{ id: "1" }, { id: "2" }, { id: "3", node: "laptop" }],
	});
	expect(await liveWindowOwners(["77-9", "terminal-4"])).toEqual([
		{},
		{ session: "77-9" },
		{ session: "88-2" },
		{ session: "terminal-4" },
	]);
});

it("puts the update off while the daemon does not answer", async () => {
	vi.mocked(requestDaemonReply).mockResolvedValue(undefined);
	await expect(liveWindowOwners(["88-2"])).rejects.toThrow("did not say");
});
