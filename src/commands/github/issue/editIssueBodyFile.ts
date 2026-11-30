import { execFileSync, type StdioOptions } from "node:child_process";

export function editIssueBodyFile(
	number: number,
	repo: string | undefined,
	bodyPath: string,
	title?: string,
	stdio: StdioOptions = "inherit",
): void {
	execFileSync(
		"gh",
		[
			"issue",
			"edit",
			String(number),
			"--body-file",
			bodyPath,
			...(title === undefined ? [] : ["--title", title]),
			...(repo ? ["--repo", repo] : []),
		],
		{ stdio },
	);
}
