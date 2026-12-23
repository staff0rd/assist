import { linkItemBoard, type BoardLinkItem } from "./linkItemBoard";
import { linkItemState } from "./linkItemState";
import { linkStatusQuery } from "./linkStatusQuery";
import type { LinkRef, LinkResult } from "./LinkState";
import { projectAccess } from "./projectAccess";
import {
	runLinkStatusQuery,
	type LinkStatusResponse,
} from "./runLinkStatusQuery";

type Items = (BoardLinkItem | null | undefined)[];

function responseItems(refs: LinkRef[], { data }: LinkStatusResponse): Items {
	if (!data) throw new Error("gh api graphql returned no data");
	return refs.map((_, i) => data[`i${i}`]?.issueOrPullRequest);
}

function lacksProjectScope({ errors }: LinkStatusResponse): boolean {
	return (errors ?? []).some(({ type }) => type === "INSUFFICIENT_SCOPES");
}

function someProjectsRefused({ errors }: LinkStatusResponse): boolean {
	return (errors ?? []).some(({ path }) => path?.includes("projectItems"));
}

async function queryStateOnly(
	refs: LinkRef[],
	run: typeof runLinkStatusQuery,
): Promise<Items> {
	return responseItems(
		refs,
		await run(linkStatusQuery(refs, { boards: false })),
	);
}

async function queryItems(
	refs: LinkRef[],
	run: typeof runLinkStatusQuery,
): Promise<Items> {
	if (projectAccess.isRefused()) return queryStateOnly(refs, run);
	const response = await run(linkStatusQuery(refs));
	const scopeMissing = lacksProjectScope(response);
	if (scopeMissing) projectAccess.refuse();
	if (!scopeMissing && !someProjectsRefused(response))
		return responseItems(refs, response);
	const items = response.data ? responseItems(refs, response) : [];
	if (items.length > 0 && items.every(Boolean)) return items;
	const stateOnly = await queryStateOnly(refs, run);
	return stateOnly.map((item, i) => items[i] ?? item);
}

export async function queryLinkStates(
	refs: LinkRef[],
	run = runLinkStatusQuery,
): Promise<(LinkResult | null)[]> {
	return (await queryItems(refs, run)).map((item) => {
		const state = linkItemState(item);
		return state && { state, board: linkItemBoard(item) };
	});
}
