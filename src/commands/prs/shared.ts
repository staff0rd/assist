import { execFileSync, execSync } from "node:child_process";
import { currentPrSelector } from "./currentPrSelector";
import { exitWithoutPr } from "./exitWithoutPr";
import { getPreferredRemoteRepo } from "./getPreferredRemoteRepo";
import { isNoPullRequest } from "./isNoPullRequest";

export function isGhNotInstalled(error: unknown): boolean {
	if (error instanceof Error) {
		const msg = error.message.toLowerCase();
		return msg.includes("enoent") || msg.includes("command not found");
	}
	return false;
}

export function getRepoInfo(): { org: string; repo: string } {
	const preferred = getPreferredRemoteRepo();
	if (preferred) return preferred;
	const repoInfo = JSON.parse(
		execSync("gh repo view --json owner,name", { encoding: "utf8" }),
	);
	return { org: repoInfo.owner.login, repo: repoInfo.name };
}

export function getCurrentBranch(): string {
	return execSync("git rev-parse --abbrev-ref HEAD", {
		encoding: "utf8",
	}).trim();
}

function viewCurrentPr<T>(fields: string): T {
	const { org, repo } = getRepoInfo();
	const selector = currentPrSelector(getCurrentBranch(), org);
	return JSON.parse(
		execFileSync(
			"gh",
			["pr", "view", selector, "--json", fields, "-R", `${org}/${repo}`],
			{
				encoding: "utf8",
			},
		),
	);
}

export function getCurrentPrNumber(): number {
	try {
		return viewCurrentPr<{ number: number }>("number").number;
	} catch (error) {
		exitWithoutPr(error);
	}
}

export function getCurrentPr(): {
	number: number;
	title: string;
	body: string;
} {
	try {
		return viewCurrentPr<{ number: number; title: string; body: string }>(
			"number,title,body",
		);
	} catch (error) {
		exitWithoutPr(error);
	}
}

export function getCurrentPrNodeId(): string {
	try {
		return viewCurrentPr<{ id: string }>("id").id;
	} catch (error) {
		exitWithoutPr(error);
	}
}

export function findCurrentPrNumber(): number | null {
	return findCurrentPr()?.number ?? null;
}

export function findCurrentPr(): {
	number: number;
	state: "OPEN" | "CLOSED" | "MERGED";
	body: string;
} | null {
	try {
		return viewCurrentPr("number,state,body");
	} catch (error) {
		if (isNoPullRequest(error)) {
			return null;
		}
		throw error;
	}
}
