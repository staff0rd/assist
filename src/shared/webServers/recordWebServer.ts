import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { webServersDir } from "./webServersDir";

/** Records this process's web server port so CLI commands can find it, until the process exits. */
export function recordWebServer(port: number, dir = webServersDir()): void {
	const path = join(dir, `${port}.json`);
	mkdirSync(dir, { recursive: true });
	writeFileSync(
		path,
		JSON.stringify({ port, pid: process.pid, startedAt: Date.now() }),
	);
	process.on("exit", () => {
		try {
			const { pid } = JSON.parse(readFileSync(path, "utf8")) as {
				pid?: number;
			};
			if (pid === process.pid) rmSync(path, { force: true });
		} catch {}
	});
}
