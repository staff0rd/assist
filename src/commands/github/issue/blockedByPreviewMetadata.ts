import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import type { BlockedByChange } from "./BlockedByLink";

export function blockedByPreviewMetadata(
	issueSlug: string,
	change: BlockedByChange,
): PreviewMetadata {
	const { owner, repo, number, title, label, action } = change;
	const sameRepo = `${owner}/${repo}`.toLowerCase() === issueSlug.toLowerCase();
	return {
		label: action === "add" ? "Add blocked by" : "Remove blocked by",
		value: `${sameRepo ? `#${number}` : label} ${title}`,
		url: `https://github.com/${owner}/${repo}/issues/${number}`,
		icon: "blocked",
		...(action === "remove" && { struck: true }),
	};
}
