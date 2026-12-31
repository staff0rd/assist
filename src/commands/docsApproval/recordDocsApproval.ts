import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { DocsApproval } from "./docsApprovalSchema";
import { getDocsApprovalPath } from "./getDocsApprovalPath";

export function recordDocsApproval(
	{ repo, pages }: DocsApproval,
	approvedBy: string,
): void {
	const approvedAt = new Date().toISOString();
	for (const { path, content } of pages) {
		const file = getDocsApprovalPath(repo, { path, content });
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(
			file,
			JSON.stringify({ repo, path, content, approvedBy, approvedAt }),
		);
	}
}
