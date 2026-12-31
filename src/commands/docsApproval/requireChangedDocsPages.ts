import { loadConfig } from "../../shared/loadConfig";
import { docsApprovalRepo } from "./docsApprovalRepo";
import type { DocsApproval } from "./docsApprovalSchema";
import { failAskDocs } from "./failAskDocs";
import { gitTopLevel } from "./gitTopLevel";
import { listChangedDocsPages } from "./listChangedDocsPages";

export function requireChangedDocsPages(): DocsApproval {
	const globs = loadConfig().docs?.requireApproval ?? [];
	if (globs.length === 0)
		failAskDocs(
			"docs.requireApproval is not set, so no page in this repo needs approval.",
		);
	const root = gitTopLevel();
	const pages = listChangedDocsPages(globs, root);
	if (pages.length === 0)
		failAskDocs(
			`no page matching docs.requireApproval (${globs.join(", ")}) has changed, so there is nothing to approve.`,
		);

	return { repo: docsApprovalRepo(root), pages };
}
