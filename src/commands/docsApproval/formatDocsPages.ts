import type { DocsPage } from "./docsApprovalSchema";

export function formatDocsPages(
	pages: DocsPage[],
	heading = "Pages this approves",
): string {
	return [
		`## ${heading}`,
		"",
		...pages.map(({ path, change }) => `- \`${path}\` (${change})`),
	].join("\n");
}
