import type { ChildProcess } from "node:child_process";
import { killTree } from "../sessions/daemon/killTree";

export function stopCodexAppServer(child: ChildProcess): void {
	const runsInsideShell = process.platform === "win32";
	if (runsInsideShell && child.pid) killTree(child.pid);
	else child.kill();
}
