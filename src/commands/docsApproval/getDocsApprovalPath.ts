import { createHash } from "node:crypto";
import { join } from "node:path";
import { getRestrictedDir } from "../codeComment/getRestrictedDir";
import type { DocsPage } from "./docsApprovalSchema";

const sha256 = (text: string) =>
	createHash("sha256").update(text).digest("hex");

export function getDocsApprovalPath(
	repo: string,
	{ path, content }: Pick<DocsPage, "path" | "content">,
): string {
	return join(
		getRestrictedDir(),
		"docs-approvals",
		sha256(repo),
		`${sha256(`${path}\0${content}`)}.json`,
	);
}
