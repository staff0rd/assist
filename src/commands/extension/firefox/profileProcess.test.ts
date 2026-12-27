import { describe, expect, it, vi } from "vitest";
import { profileProcess } from "./profileProcess";

const FIREFOX =
	"/Applications/Firefox Developer Edition.app/Contents/MacOS/firefox";
const AGENT = "/profiles/x1.assist-agent";
const WORK = "/profiles/x2.work";

/** Two profiles running on the same Firefox program. */
function macRunning(holders: Record<string, string>, program = FIREFOX) {
	return vi.fn(async (command: string, args: string[]) => {
		if (command === "ps") return `${program}\n`;
		const pids = holders[args.at(-1) ?? ""];
		if (!pids) throw Object.assign(new Error("none"), { code: 1 });
		return pids;
	});
}

describe("profileProcess", () => {
	it("tells the agent profile's process from another profile's on the same program", async () => {
		const run = macRunning({
			[`${AGENT}/.parentlock`]: "101\n",
			[`${WORK}/.parentlock`]: "202\n",
		});
		expect(await profileProcess("macos", AGENT, run)).toBe(101);
		expect(await profileProcess("macos", WORK, run)).toBe(202);
	});

	it("finds none when only another profile is running", async () => {
		const run = macRunning({ [`${WORK}/.parentlock`]: "202\n" });
		expect(await profileProcess("macos", AGENT, run)).toBe("none");
	});

	it.each([
		{ when: "two processes hold it", pids: "101\n102\n", program: FIREFOX },
		{ when: "another program holds it", pids: "101\n", program: "/bin/cp" },
	])("does not name a process when $when", async ({ pids, program }) => {
		const run = macRunning({ [`${AGENT}/.parentlock`]: pids }, program);
		expect(await profileProcess("macos", AGENT, run)).toBe("unknown");
	});

	it("does not take a failure to look for a profile that is not running", async () => {
		const run = vi.fn(async () => {
			throw Object.assign(new Error("missing"), { code: "ENOENT" });
		});
		expect(await profileProcess("macos", AGENT, run)).toBe("unknown");
	});
});
