import type { GraphqlWorld } from "./GraphqlWorld";
import { repoMetadataReply } from "./repoMetadataReply";

export const ISSUE_URL = "https://github.com/acme/widgets/issues/7";
export const CREATED_NUMBER = 7;

export const PROJECT = {
	id: "PVT_1",
	title: "Roadmap",
	field: {
		id: "F_status",
		options: [
			{ id: "OPT_backlog", name: "Backlog" },
			{ id: "OPT_done", name: "Done" },
		],
	},
};

const MUTATION_REPLIES: [string, object][] = [
	["addSubIssue", { addSubIssue: { subIssue: { id: "I_1" } } }],
	[
		"addProjectV2ItemById",
		{ addProjectV2ItemById: { item: { id: "PVTI_1" } } },
	],
	[
		"updateProjectV2ItemFieldValue",
		{ updateProjectV2ItemFieldValue: { projectV2Item: { id: "PVTI_1" } } },
	],
];

function projectReply(world: GraphqlWorld, query: string): string {
	const root = query.includes("organization(login:") ? "organization" : "user";
	const found = root === (world.projectRoot ?? "organization");
	return JSON.stringify({
		data: { [root]: found ? { projectV2: world.project ?? null } : null },
	});
}

function issueReply(world: GraphqlWorld, number: unknown): string {
	const found = number === CREATED_NUMBER || (world.parentExists ?? true);
	const id = number === CREATED_NUMBER ? "I_1" : "I_parent";
	return JSON.stringify({
		data: {
			repository: {
				issue: found ? { id, title: `Parent ${String(number)}` } : null,
			},
		},
	});
}

export function graphqlReplies(world: GraphqlWorld = {}) {
	return (query: string, variables?: Record<string, unknown>) => {
		const metadata = repoMetadataReply(world, query, variables);
		if (metadata !== undefined) return metadata;
		if (query.includes("projectV2(number:")) return projectReply(world, query);
		if (query.includes("issue(number:"))
			return issueReply(world, variables?.number);
		const mutation = MUTATION_REPLIES.find(([name]) => query.includes(name));
		return JSON.stringify({
			data: mutation?.[1] ?? {
				updateIssueIssueType: { issue: { id: "I_1" } },
			},
		});
	};
}
