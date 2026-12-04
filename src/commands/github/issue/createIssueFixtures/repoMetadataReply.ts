import type { GraphqlWorld } from "./GraphqlWorld";

function page(connection: string, nodes: object[]): string {
	return JSON.stringify({
		data: {
			repository: {
				[connection]: {
					nodes,
					pageInfo: { hasNextPage: false, endCursor: null },
				},
			},
		},
	});
}

function assignableReply(world: GraphqlWorld, wanted: string): string {
	const nodes = (world.assignable ?? [])
		.filter((login) => login.toLowerCase().includes(wanted.toLowerCase()))
		.map((login) => ({ login }));
	return JSON.stringify({
		data: { repository: { assignableUsers: { nodes } } },
	});
}

export function repoMetadataReply(
	world: GraphqlWorld,
	query: string,
	variables?: Record<string, unknown>,
): string | undefined {
	if (query.includes("assignableUsers("))
		return assignableReply(world, String(variables?.query));
	if (query.includes("viewer {"))
		return JSON.stringify({ data: { viewer: { login: world.viewer } } });
	if (query.includes("milestones(first:"))
		return page(
			"milestones",
			(world.milestones ?? []).map((title) => ({ title })),
		);
	if (query.includes("labels(first:"))
		return page(
			"labels",
			(world.labels ?? []).map((name) => ({ name })),
		);
	if (query.includes("issueTypes"))
		return JSON.stringify({
			data: { organization: { issueTypes: { nodes: world.orgTypes ?? [] } } },
		});
	return undefined;
}
