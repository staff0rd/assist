import { linkItemBoard, type BoardLinkItem } from "./linkItemBoard";
import { linkItemState } from "./linkItemState";
import { linkStatusQuery } from "./linkStatusQuery";
import type { LinkRef, LinkResult } from "./LinkState";
import {
	runLinkStatusQuery,
	type LinkStatusResponse,
} from "./runLinkStatusQuery";

type Items = (BoardLinkItem | null | undefined)[];

function responseItems(refs: LinkRef[], { data }: LinkStatusResponse): Items {
	if (!data) throw new Error("gh api graphql returned no data");
	return refs.map((_, i) => data[`i${i}`]?.issueOrPullRequest);
}

function projectsUnreadable({ errors }: LinkStatusResponse): boolean {
	return (errors ?? []).some(
		({ type, path }) =>
			type === "INSUFFICIENT_SCOPES" || path?.includes("projectItems"),
	);
}

async function queryItems(
	refs: LinkRef[],
	run: typeof runLinkStatusQuery,
): Promise<Items> {
	const response = await run(linkStatusQuery(refs));
	if (!projectsUnreadable(response)) return responseItems(refs, response);
	const items = response.data ? responseItems(refs, response) : [];
	if (items.length > 0 && items.every(Boolean)) return items;
	const stateOnly = await run(linkStatusQuery(refs, { boards: false }));
	return responseItems(refs, stateOnly).map((item, i) => items[i] ?? item);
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
