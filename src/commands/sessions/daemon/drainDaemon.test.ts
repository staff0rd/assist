import { afterEach, describe, expect, it, vi } from "vitest";
import { clearPersistedSessionsOnDrain } from "./clearPersistedSessionsOnDrain";
import { connectToDaemon } from "./connectToDaemon";
import { DaemonAccessDeniedError } from "./DaemonAccessDeniedError";
import { drainDaemon } from "./drainDaemon";

vi.mock("./connectToDaemon", () => ({ connectToDaemon: vi.fn() }));
vi.mock("./clearPersistedSessionsOnDrain", () => ({
	clearPersistedSessionsOnDrain: vi.fn(),
}));

describe("drainDaemon", () => {
	afterEach(() => {
		vi.clearAllMocks();
		process.exitCode = undefined;
	});

	it("clears persisted sessions when no daemon is running", async () => {
		vi.mocked(connectToDaemon).mockRejectedValue(new Error("ENOENT"));

		await drainDaemon();

		expect(clearPersistedSessionsOnDrain).toHaveBeenCalledTimes(1);
	});

	it("keeps persisted sessions when a running daemon denies access", async () => {
		vi.mocked(connectToDaemon).mockRejectedValue(
			new DaemonAccessDeniedError("EPERM", undefined),
		);
		const error = vi.spyOn(console, "error").mockImplementation(() => {});

		await drainDaemon();

		expect(clearPersistedSessionsOnDrain).not.toHaveBeenCalled();
		expect(error).toHaveBeenCalledWith(
			"Access to the running sessions daemon was denied (EPERM)",
		);
		expect(process.exitCode).toBe(1);
	});
});
