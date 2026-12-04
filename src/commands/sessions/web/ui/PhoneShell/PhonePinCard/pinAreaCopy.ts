type AreaCopy = { eyebrow: string; title: string; approved: string };

const copy: Record<string, AreaCopy> = {
	docs: {
		eyebrow: "Docs unlock",
		title: "Approve docs changes",
		approved: "Approved: the agent can change docs pages this phase.",
	},
	schema: {
		eyebrow: "Schema unlock",
		title: "Approve database schema changes",
		approved: "Approved: the agent can change schema files.",
	},
};

export function pinAreaCopy(area: string): AreaCopy {
	return (
		copy[area] ?? {
			eyebrow: `${area} unlock`,
			title: `Approve ${area} changes`,
			approved: "Approved.",
		}
	);
}
