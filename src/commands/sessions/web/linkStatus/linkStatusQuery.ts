import type { LinkRef } from "./LinkState";

const BOARD_FIELDS =
	'projectItems(first: 10, includeArchived: false) { nodes { project { title } fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name color updatedAt } } } }';

function itemFields(boards: boolean): string {
	return `__typename ... on Issue { state stateReason ${boards ? BOARD_FIELDS : ""} } ... on PullRequest { state isDraft }`;
}

export function linkStatusQuery(
	refs: LinkRef[],
	{ boards } = { boards: true },
): {
	query: string;
	variables: Record<string, string | number>;
} {
	const params: string[] = [];
	const fields: string[] = [];
	const variables: Record<string, string | number> = {};
	refs.forEach((ref, i) => {
		params.push(`$o${i}: String!, $r${i}: String!, $n${i}: Int!`);
		fields.push(
			`i${i}: repository(owner: $o${i}, name: $r${i}) { issueOrPullRequest(number: $n${i}) { ${itemFields(boards)} } }`,
		);
		variables[`o${i}`] = ref.owner;
		variables[`r${i}`] = ref.repo;
		variables[`n${i}`] = ref.number;
	});
	return {
		query: `query(${params.join(", ")}) { ${fields.join(" ")} }`,
		variables,
	};
}
