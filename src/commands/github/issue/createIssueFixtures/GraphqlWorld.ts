export type GraphqlWorld = {
	orgTypes?: { id: string; name: string }[];
	project?: { id: string; title: string; field?: unknown } | null;
	projectRoot?: "organization" | "user";
	labels?: string[];
	milestones?: string[];
	parentExists?: boolean;
	assignable?: string[];
	viewer?: string;
};
