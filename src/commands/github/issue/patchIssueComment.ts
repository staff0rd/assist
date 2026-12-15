import { execFileSync } from "node:child_process";
import { commentUrl } from "./commentUrl";

export function patchIssueComment(
	owner: string,
	repo: string,
	commentId: number,
	body: string,
): string | undefined {
	let raw: string;
	try {
		raw = execFileSync(
			"gh",
			[
				"api",
				"-X",
				"PATCH",
				`repos/${owner}/${repo}/issues/comments/${commentId}`,
				"--input",
				"-",
			],
			{ input: JSON.stringify({ body }), encoding: "utf8" },
		);
	} catch {
		process.exit(1);
	}
	return commentUrl(raw);
}
