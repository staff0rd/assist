import type { DocsPage } from "./docsApprovalSchema";

export function formatDocsPages(pages: DocsPage[]): string {
	return [
		"## Pages this approves",
		"",
		...pages.map(({ path, change }) => `- \`${path}\` (${change})`),
	].join("\n");
}
