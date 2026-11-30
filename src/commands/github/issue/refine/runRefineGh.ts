import { execFileSync } from "node:child_process";

export function runRefineGh(
	args: string[],
	failure: string,
	input?: string,
): string {
	try {
		return execFileSync("gh", args, {
			encoding: "utf8",
			input,
			stdio: ["pipe", "pipe", "pipe"],
		});
	} catch (error) {
		const stderr = (error as { stderr?: string }).stderr?.toString().trim();
		throw new Error(stderr || failure);
	}
}
