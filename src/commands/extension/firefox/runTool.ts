import { execFileSync } from "node:child_process";

export type ToolResult = { ok: boolean; output: string };
export type RunTool = (
	command: string,
	args: string[],
	input?: string,
) => ToolResult;

export function runTool(
	command: string,
	args: string[],
	input?: string,
): ToolResult {
	try {
		const output = execFileSync(command, args, {
			encoding: "utf8",
			input,
			stdio: ["pipe", "pipe", "pipe"],
		});
		return { ok: true, output };
	} catch (error) {
		const { stderr, message } = error as { stderr?: string; message: string };
		return { ok: false, output: stderr?.trim() || message };
	}
}
