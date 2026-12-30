import { rm } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { daemonLog } from "../daemonLog";
import { deleteTreeDirectly } from "./deleteTreeDirectly";
import { deleteViaDocker } from "./deleteViaDocker";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./git", () => ({ git: vi.fn(() => Promise.resolve("")) }));
vi.mock("./deleteViaDocker", () => ({ deleteViaDocker: vi.fn() }));
vi.mock("node:fs/promises", () => ({ rm: vi.fn() }));
vi.mock("node:timers/promises", () => ({
	setTimeout: vi.fn(() => Promise.resolve()),
}));

const rmMock = vi.mocked(rm);
const delayMock = vi.mocked(delay);
const logs = () => vi.mocked(daemonLog).mock.calls.map(([line]) => line);

const failure = (code: string) =>
	Object.assign(new Error(`${code}: rmdir`), { code });

const remove = () => deleteTreeDirectly("/no/repo", "/no/repo-2", "test");

describe("deleteTreeDirectly on a locked tree", () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("gives up after a fixed number of whole-tree attempts, within 5 seconds", async () => {
		rmMock.mockRejectedValue(failure("EBUSY"));

		const removal = await remove();

		expect(removal).toEqual({ removed: false, reason: "EBUSY: rmdir" });
		expect(rmMock).toHaveBeenCalledTimes(4);
		for (const [, options] of rmMock.mock.calls)
			expect(options).not.toHaveProperty("maxRetries");
		const waited = delayMock.mock.calls.reduce(
			(total, [ms]) => total + (ms ?? 0),
			0,
		);
		expect(waited).toBeLessThan(5_000);
		expect(
			logs().some((l) => l.includes("left in place for the next reconcile")),
		).toBe(true);
		expect(deleteViaDocker).not.toHaveBeenCalled();
	});

	it("deletes the tree when the lock clears between attempts", async () => {
		rmMock
			.mockRejectedValueOnce(failure("EBUSY"))
			.mockRejectedValueOnce(failure("EBUSY"))
			.mockResolvedValueOnce(undefined);

		expect(await remove()).toEqual({ removed: true });
		expect(rmMock).toHaveBeenCalledTimes(3);
	});

	it("falls back to Docker at once on EACCES", async () => {
		rmMock.mockRejectedValue(failure("EACCES"));
		vi.mocked(deleteViaDocker).mockResolvedValue({ removed: true });

		expect(await remove()).toEqual({ removed: true });
		expect(rmMock).toHaveBeenCalledTimes(1);
		expect(deleteViaDocker).toHaveBeenCalledOnce();
	});

	it("falls back to Docker when EPERM outlasts the attempts", async () => {
		rmMock.mockRejectedValue(failure("EPERM"));
		vi.mocked(deleteViaDocker).mockResolvedValue({ removed: true });

		expect(await remove()).toEqual({ removed: true });
		expect(rmMock).toHaveBeenCalledTimes(4);
		expect(deleteViaDocker).toHaveBeenCalledOnce();
	});
});
