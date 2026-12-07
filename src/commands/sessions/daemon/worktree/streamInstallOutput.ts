import type { ChildProcess } from "node:child_process";
import { stripAnsi } from "../../../../shared/stripAnsi";
import { daemonLog } from "../daemonLog";
import type { InstallProgress } from "./InstallProgress";

export function streamInstallOutput(
	worktreePath: string,
	where: string,
	child: ChildProcess,
	onOutput: InstallProgress["output"],
): void {
	const log = (raw: string) => {
		const line = stripAnsi(raw.replace(/\r$/, "")).split("\r").at(-1)?.trim();
		if (line) daemonLog(`worktree ${worktreePath} install${where}: ${line}`);
	};
	for (const stream of ["stdout", "stderr"] as const) {
		let partial = "";
		child[stream]?.on("data", (chunk: Buffer) => {
			const text = chunk.toString();
			onOutput(stream, text);
			const lines = (partial + text).split("\n");
			partial = lines.pop() ?? "";
			for (const line of lines) log(line);
		});
		child[stream]?.on("end", () => {
			log(partial);
			partial = "";
		});
	}
}
