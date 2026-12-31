import type { ConfigHelpEntry } from "../../shared/configHelp";

export const docsApprovalConfigHelp: ConfigHelpEntry[] = [
	{
		key: "docs.requireApproval",
		setter: 'assist config set docs.requireApproval "docs/guide/**"',
		note: "globs, from the repo root, of pages 'assist commit' refuses until the user approves their exact content with 'assist ask-docs' (default: unset, no check)",
	},
];
