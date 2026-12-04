type GhIssueCreateMetadata = {
	labels?: string[];
	milestone?: string;
	assignees?: string[];
};

export function ghIssueCreateArgs(
	title: string,
	body: string,
	repo: string | undefined,
	metadata: GhIssueCreateMetadata | undefined,
): string[] {
	const args = ["issue", "create", "--title", title, "--body", body];
	if (repo) args.push("--repo", repo);
	for (const label of metadata?.labels ?? []) args.push("--label", label);
	if (metadata?.milestone) args.push("--milestone", metadata.milestone);
	for (const login of metadata?.assignees ?? []) args.push("--assignee", login);
	return args;
}
