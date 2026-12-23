import { execFile } from "node:child_process";
import { readlink } from "node:fs/promises";
import { basename } from "node:path";
import { promisify } from "node:util";

export type FirefoxProbe = {
	run: (command: string, args: string[]) => Promise<string>;
	readExe: (pid: string) => Promise<string>;
};

const TIMEOUT_MS = 5_000;
const UNREADABLE = "?";

const LIST_PS1 = [
	"[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)",
	`Get-Process | Where-Object ProcessName -eq 'firefox' | ForEach-Object { if ($_.Path) { $_.Path } else { '${UNREADABLE}' } }`,
].join("; ");

export const firefoxProbe: FirefoxProbe = {
	async run(command, args) {
		const { stdout } = await promisify(execFile)(command, args, {
			timeout: TIMEOUT_MS,
			windowsHide: true,
			maxBuffer: 16 * 1024 * 1024,
		});
		return stdout;
	},
	readExe: (pid) => readlink(`/proc/${pid}/exe`),
};

function lines(output: string): string[] {
	return output
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
}

async function onWindows({ run }: FirefoxProbe): Promise<string[]> {
	return lines(
		await run("powershell.exe", [
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			LIST_PS1,
		]),
	);
}

async function onMac({ run }: FirefoxProbe): Promise<string[]> {
	return lines(await run("ps", ["-axww", "-o", "comm="])).filter(
		(path) => basename(path) === "firefox",
	);
}

async function firefoxPids({ run }: FirefoxProbe): Promise<string[]> {
	try {
		return lines(await run("pgrep", ["-x", "firefox.*"]));
	} catch (error) {
		// why: pgrep exits 1 when nothing matches; anything else means it could not look
		if ((error as { code?: unknown }).code === 1) return [];
		throw error;
	}
}

async function onLinux(probe: FirefoxProbe): Promise<string[]> {
	return Promise.all(
		(await firefoxPids(probe)).map(async (pid) => {
			try {
				// why: Linux marks a program whose file was replaced by an update
				return (await probe.readExe(pid)).replace(/ \(deleted\)$/, "");
			} catch {
				return UNREADABLE;
			}
		}),
	);
}

/** The program path of each running Firefox, undefined where one can't be read. Rejects when it can't look. */
export async function runningFirefoxPaths(
	platform: string,
	probe: FirefoxProbe,
): Promise<(string | undefined)[]> {
	const list = { windows: onWindows, macos: onMac, linux: onLinux }[platform];
	if (!list) throw new Error(`can't list programs on ${platform}`);
	return (await list(probe)).map((path) =>
		path === UNREADABLE ? undefined : path,
	);
}
