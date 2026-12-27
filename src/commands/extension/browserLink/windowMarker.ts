import type { WindowOwner } from "./types";

export const WINDOW_MARKER_PAGE = "/browser/window";

/** What a page left open in a window says about it: whose it is, and which of its tabs was in front. */
type WindowMarker = { code: string; owner: WindowOwner; front: number };

/** Window ids change when Firefox restarts, but the pages open in a window come back with it, so one of them can say whose it is. */
export const windowMarker = {
	url(server: string, { code, owner, front }: WindowMarker): string {
		const url = new URL(WINDOW_MARKER_PAGE, server);
		url.searchParams.set("code", code);
		url.searchParams.set("front", String(front));
		if (owner.session !== undefined)
			url.searchParams.set("session", owner.session);
		return url.href;
	},
	read(url: string | undefined): WindowMarker | undefined {
		if (!url || !URL.canParse(url)) return undefined;
		const { pathname, searchParams } = new URL(url);
		const code = searchParams.get("code");
		if (pathname !== WINDOW_MARKER_PAGE || !code) return undefined;
		return {
			code,
			owner: { session: searchParams.get("session") ?? undefined },
			front: Number(searchParams.get("front")),
		};
	},
};
