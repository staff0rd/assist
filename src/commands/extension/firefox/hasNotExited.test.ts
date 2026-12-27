import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isPidAlive } from "../../sessions/daemon/readDaemonPidFile";
import { hasNotExited } from "./hasNotExited";
import { quitProcess } from "./quitProcess";
import { startUnreapedChild } from "./startUnreapedChild";

describe.skipIf(process.platform === "win32")("hasNotExited", () => {
	let child: Awaited<ReturnType<typeof startUnreapedChild>>;

	beforeEach(async () => {
		child = await startUnreapedChild();
	});
	afterEach(() => child.stop());

	it("lets quitProcess take a real process that its parent never reaps as quit", async () => {
		expect(await hasNotExited(child.pid)).toBe(true);
		expect(await quitProcess("linux", child.pid)).toBe(true);
		expect(isPidAlive(child.pid)).toBe(true);
		expect(await hasNotExited(child.pid)).toBe(false);
	});

	it.each([
		{ state: "Z\n", running: false },
		{ state: "Z+\n", running: false },
		{ state: "Zl\n", running: true },
		{ state: "Sl\n", running: true },
	])("answers $running for state $state", async ({ state, running }) => {
		expect(await hasNotExited(child.pid, async () => state)).toBe(running);
	});

	it("takes a process whose state can't be read as running", async () => {
		const run = async () => {
			throw new Error("no ps");
		};
		expect(await hasNotExited(child.pid, run)).toBe(true);
	});
});
