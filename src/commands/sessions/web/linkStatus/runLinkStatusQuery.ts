import { execFile } from "node:child_process";
import type { BoardLinkItem } from "./linkItemBoard";
import type { linkStatusQuery } from "./linkStatusQuery";

export type LinkStatusResponse = {
	data?: Record<
		string,
		{ issueOrPullRequest?: BoardLinkItem | null } | null
	> | null;
	errors?: { type?: string; path?: (string | number)[] }[];
};

export function runLinkStatusQuery(
	query: ReturnType<typeof linkStatusQuery>,
): Promise<LinkStatusResponse> {
	return new Promise((resolve, reject) => {
		const child = execFile(
			"gh",
			["api", "graphql", "--input", "-"],
			{ encoding: "utf8", windowsHide: true, maxBuffer: 16 * 1024 * 1024 },
			(error, stdout, stderr) => {
				try {
					const parsed = JSON.parse(stdout) as LinkStatusResponse;
					if (parsed.data || parsed.errors) return resolve(parsed);
				} catch {}
				reject(error ?? new Error(stderr || "gh api graphql returned no data"));
			},
		);
		child.stdin?.end(JSON.stringify(query));
	});
}
