import { describe, expect, it, vi } from "vitest";
import { unlinkedDaemonSocket } from "../../../test/mocks/unlinkedDaemonSocket";
import { connectToDaemon } from "../daemon/connectToDaemon";
import { requestSession } from "./requestSession";

vi.mock("../daemon/connectToDaemon", () => ({ connectToDaemon: vi.fn() }));
vi.mock("../daemon/daemonLog", () => ({ daemonLog: vi.fn() }));

describe("requestSession", () => {
	it("rejects naming the node when routeToLink has no link to it", async () => {
		vi.mocked(connectToDaemon).mockResolvedValue(unlinkedDaemonSocket());

		await expect(
			requestSession({ type: "create-assist", node: "mac", assistArgs: [] }),
		).rejects.toThrow("No link to node mac");
	});
});
