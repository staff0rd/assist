import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

// why: before this, Firefox on Linux set up its SIGTERM handler too early to take effect, so the signal killed it with its session unsaved (Mozilla bug 2086801)
const FIRST_VERSION = 163;

/** Whether the Linux Firefox at a path quits normally on SIGTERM. */
export async function quitsOnSignal(program: string): Promise<boolean> {
	const ini = await readFile(join(dirname(program), "application.ini"), "utf8");
	return Number(/^Version=(\d+)/m.exec(ini)?.[1] ?? 0) >= FIRST_VERSION;
}
