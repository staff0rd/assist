import {
	mkdirSync,
	mkdtempSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { linuxLockHolders } from "./linuxLockHolders";
import type { LockProbe } from "./lockHolders";
import { profileProcess } from "./profileProcess";
import { quitsOnSignal } from "./quitsOnSignal";

const MAC_FIREFOX =
	"/Applications/Firefox Developer Edition.app/Contents/MacOS/firefox";

const failing = (code: unknown) => async () => {
	throw Object.assign(new Error("failed"), { code });
};

const probeWith = (probe: Partial<LockProbe>): LockProbe => ({
	run: failing("ENOENT"),
	runScript: failing("ENOENT"),
	onLinux: failing("ENOENT"),
	quitsOnSignal: async () => true,
	...probe,
});

describe("profileProcess", () => {
	describe("on macOS", () => {
		const AGENT = "/profiles/x1.assist-agent";
		const WORK = "/profiles/x2.work";

		/** Two profiles running on the same Firefox program. */
		const running = (holders: Record<string, string>, program = MAC_FIREFOX) =>
			probeWith({
				run: async (command, args) => {
					if (command === "ps") return `${program}\n`;
					return holders[args.at(-1) ?? ""] ?? failing(1)();
				},
			});

		it("tells the agent profile's process from another profile's on the same program", async () => {
			const probe = running({
				[`${AGENT}/.parentlock`]: "101\n",
				[`${WORK}/.parentlock`]: "202\n",
			});
			expect(await profileProcess("macos", AGENT, probe)).toBe(101);
			expect(await profileProcess("macos", WORK, probe)).toBe(202);
		});

		it("finds none when only another profile is running", async () => {
			const probe = running({ [`${WORK}/.parentlock`]: "202\n" });
			expect(await profileProcess("macos", AGENT, probe)).toBe("none");
		});

		it.each([
			{
				when: "two processes hold it",
				pids: "101\n102\n",
				program: MAC_FIREFOX,
			},
			{ when: "another program holds it", pids: "101\n", program: "/bin/cp" },
		])("does not name a process when $when", async ({ pids, program }) => {
			const probe = running({ [`${AGENT}/.parentlock`]: pids }, program);
			expect(await profileProcess("macos", AGENT, probe)).toBe("unknown");
		});
	});

	describe("on Linux", () => {
		const FIREFOX = "/usr/lib/firefox-devedition/firefox";
		let root: string;
		let proc: string;

		beforeEach(() => {
			root = mkdtempSync(join(tmpdir(), "assist-profile-process-"));
			proc = join(root, "proc");
			mkdirSync(join(proc, "self"), { recursive: true });
			for (const name of ["agent", "work"]) {
				mkdirSync(join(root, name));
				writeFileSync(join(root, name, ".parentlock"), "");
			}
			// why: a profile folder can be reached through a link, but /proc names the real file
			symlinkSync(join(root, "agent"), join(root, "linked"));
		});
		afterEach(() => rmSync(root, { recursive: true }));

		function start(pid: number, exe: string, open?: string) {
			mkdirSync(join(proc, String(pid), "fd"), { recursive: true });
			symlinkSync(exe, join(proc, String(pid), "exe"));
			symlinkSync("socket:[1]", join(proc, String(pid), "fd", "3"));
			if (open)
				symlinkSync(
					join(realpathSync(root), open, ".parentlock"),
					join(proc, String(pid), "fd", "4"),
				);
		}
		const find = (profile: string) =>
			profileProcess(
				"linux",
				join(root, profile),
				probeWith({ onLinux: (file) => linuxLockHolders(file, proc) }),
			);

		it("tells the agent profile's process from another profile's on the same program", async () => {
			start(101, FIREFOX, "agent");
			start(102, FIREFOX);
			start(202, FIREFOX, "work");
			expect(await find("agent")).toBe(101);
			expect(await find("linked")).toBe(101);
			expect(await find("work")).toBe(202);
		});

		it.each([`${FIREFOX}-bin (deleted)`, "/usr/lib/firefox-esr/firefox-esr"])(
			"finds one running as %s",
			async (exe) => {
				start(101, exe, "agent");
				expect(await find("agent")).toBe(101);
			},
		);

		it("finds none when only another profile is running", async () => {
			start(202, FIREFOX, "work");
			mkdirSync(join(proc, "404"));
			expect(await find("agent")).toBe("none");
		});

		it("does not name a process when another program holds the lock", async () => {
			start(303, "/usr/bin/cp", "agent");
			expect(await find("agent")).toBe("unknown");
		});

		it.each([
			{ version: "163.0", expected: 101 },
			{ version: "153.9.0esr", expected: "unquittable" },
		])(
			"answers $expected for Firefox $version, by whether SIGTERM quits it normally",
			async ({ version, expected }) => {
				const program = join(root, "firefox");
				writeFileSync(
					join(root, "application.ini"),
					`[App]\nName=Firefox\nVersion=${version}\n[Gecko]\nMinVersion=${version}\n`,
				);
				const probe = probeWith({
					onLinux: async () => [{ pid: 101, program }],
					quitsOnSignal,
				});
				expect(await profileProcess("linux", root, probe)).toBe(expected);
			},
		);

		it("does not name a process when two hold the lock", async () => {
			start(101, FIREFOX, "agent");
			start(102, FIREFOX, "agent");
			expect(await find("agent")).toBe("unknown");
		});

		it("can't tell without the profile's lock file", async () => {
			rmSync(join(root, "agent", ".parentlock"));
			start(101, FIREFOX);
			expect(await find("agent")).toBe("unknown");
		});
	});

	describe("on Windows", () => {
		const AGENT = String.raw`C:\Users\O'Neil\Firefox\Profiles\x1.agent`;
		const printing = (output: string) =>
			vi.fn(async (_script: string, _timeout?: number) => output);

		it("asks Windows which process has the profile's lock open", async () => {
			const runScript = printing("101 firefox");
			expect(
				await profileProcess("windows", AGENT, probeWith({ runScript })),
			).toBe(101);
			expect(runScript.mock.calls[0][0]).toContain(
				String.raw`Holders('C:\Users\O''Neil\Firefox\Profiles\x1.agent\parent.lock')`,
			);
		});

		it("names the lock by its Windows path from WSL", async () => {
			const runScript = printing("101 firefox");
			const run = vi.fn(
				async (_command: string, _args: string[]) =>
					`${String.raw`C:\x1.agent`}\n`,
			);
			expect(
				await profileProcess(
					"windows",
					"/mnt/c/x1.agent",
					probeWith({ run, runScript }),
				),
			).toBe(101);
			expect(run).toHaveBeenCalledExactlyOnceWith("wslpath", [
				"-w",
				"/mnt/c/x1.agent",
			]);
			expect(runScript.mock.calls[0][0]).toContain(
				String.raw`Holders('C:\x1.agent\parent.lock')`,
			);
		});

		it.each([
			{ when: "nothing has it open", output: "", expected: "none" },
			{
				when: "two processes do",
				output: "101 firefox\r\n102 firefox",
				expected: "unknown",
			},
			{
				when: "another program does",
				output: "101 Backup Tool",
				expected: "unknown",
			},
			{
				when: "the answer makes no sense",
				output: "oops firefox",
				expected: "unknown",
			},
		])("answers $expected when $when", async ({ output, expected }) => {
			expect(
				await profileProcess(
					"windows",
					AGENT,
					probeWith({ runScript: printing(output) }),
				),
			).toBe(expected);
		});
	});

	it.each(["macos", "linux", "windows", "unknown"])(
		"does not take a failure to look for a profile that is not running on %s",
		async (host) => {
			expect(
				await profileProcess(host, String.raw`C:\x1.agent`, probeWith({})),
			).toBe("unknown");
		},
	);
});
