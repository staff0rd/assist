import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { webServersDir } from "./webServersDir";

export const DEFAULT_WEB_SERVER = "http://localhost:3100";

type WebServerRecord = { port: number; pid: number; startedAt: number };

function isAlive(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch (error) {
		return (error as NodeJS.ErrnoException).code === "EPERM";
	}
}

function readRecord(path: string): WebServerRecord | undefined {
	try {
		const record = JSON.parse(readFileSync(path, "utf8")) as WebServerRecord;
		return Number.isInteger(record.port) && Number.isInteger(record.pid)
			? record
			: undefined;
	} catch {
		return undefined;
	}
}

function runningWebServers(dir: string): WebServerRecord[] {
	let names: string[];
	try {
		names = readdirSync(dir);
	} catch {
		return [];
	}
	return names
		.filter((name) => name.endsWith(".json"))
		.map((name) => readRecord(join(dir, name)))
		.filter((record): record is WebServerRecord => !!record)
		.filter((record) => isAlive(record.pid));
}

/** The assist web server to talk to: `explicit` if given, else the most recently started one running on this computer, else the default port. */
export function resolveWebServer(
	explicit?: string,
	dir = webServersDir(),
): string {
	if (explicit) return explicit;
	const [latest] = runningWebServers(dir).sort(
		(a, b) => (b.startedAt ?? 0) - (a.startedAt ?? 0),
	);
	return latest ? `http://localhost:${latest.port}` : DEFAULT_WEB_SERVER;
}
