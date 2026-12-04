export type CreateIssueOptions = {
	title?: string;
	body?: string;
	repo?: string;
	type?: string;
	parent?: string;
	project?: string;
	status?: string;
	label?: string[];
	milestone?: string;
	assignee?: string[];
	screenshot?: string[];
	json?: string;
};
