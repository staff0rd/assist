import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import type { BlockedByLink } from "./BlockedByLink";

export function blockedByPreviewMetadata(
	issueSlug: string,
	link: BlockedByLink,
): PreviewMetadata {
	const { owner, repo, number, title, label } = link;
	const sameRepo = `${owner}/${repo}`.toLowerCase() === issueSlug.toLowerCase();
	return {
		label: "Add blocked by",
		value: `${sameRepo ? `#${number}` : label} ${title}`,
		url: `https://github.com/${owner}/${repo}/issues/${number}`,
		icon: "blocked",
	};
}
