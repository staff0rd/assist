import { spawn } from "node:child_process";
import { once } from "node:events";

/** Starts a real process whose parent never reaps it, so that it stays a zombie once it ends. */
export async function startUnreapedChild() {
	const parent = spawn("sh", ["-c", "sleep 60 & echo $!; exec sleep 60"], {
		stdio: ["ignore", "pipe", "ignore"],
	});
	const [output] = await once(parent.stdout, "data");
	const pid = Number(String(output));
	return {
		pid,
		stop(): void {
			process.kill(pid, "SIGKILL");
			parent.kill("SIGKILL");
		},
	};
}
