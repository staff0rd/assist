import { runGhGraphqlJson } from "../../../shared/runGhGraphqlJson";

const QUERY = `query($issueId: ID!) {
	node(id: $issueId) {
		... on Issue { blockedBy(first: 100) { nodes { id } } }
	}
}`;

export function fetchBlockedByIds(issueId: string): string[] {
	const raw = runGhGraphqlJson(QUERY, { issueId });
	const nodes = (
		JSON.parse(raw) as {
			data?: { node?: { blockedBy?: { nodes: { id: string }[] } } | null };
		}
	).data?.node?.blockedBy?.nodes;
	if (!nodes) throw new Error("Its current links could not be read");
	return nodes.map(({ id }) => id);
}
