import { execFileSync } from "node:child_process";

export type PrLink = {
	repo: string;
	number: number;
	title: string;
	url: string;
};

const PR_URL = /^https:\/\/[^/]+\/([^/]+\/[^/]+)\/pull\/(\d+)$/;

// why: gh picks the repo here, not getRepoInfo, which can name a fork once a fork's PR branch is checked out
export function fetchPrLink(prNumber: number): PrLink {
	const { title, url } = JSON.parse(
		execFileSync(
			"gh",
			["pr", "view", String(prNumber), "--json", "title,url"],
			{ encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] },
		),
	) as { title: string; url: string };
	const match = PR_URL.exec(url);
	if (!match) throw new Error(`unexpected pull request url ${url}`);
	return { repo: match[1], number: Number(match[2]), title, url };
}
