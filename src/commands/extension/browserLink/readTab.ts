import { appendPage, type MergedPage } from "./appendPage";
import type { browserApi } from "./browserApi";
import { formatElementTree } from "./formatElementTree";
import { formatFindMatches } from "./formatFindMatches";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { readFrame } from "./readFrame";
import { readFrameAtRef } from "./readFrameAtRef";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserReply, BrowserRequest, PageRead } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function readTab(
	api: Api,
	tab: { id: number; url: string },
	request: BrowserRequest & { op: "read" | "find" },
	hooks: RequestHooks,
): Promise<BrowserReply> {
	const reply = probeReply(
		request.op,
		tab.url,
		request.op === "read" && request.frame
			? await readFrameAtRef(api, tab.id, request, request.frame, hooks)
			: await probeTab(api, tab.id, request),
	);
	if (!reply.ok) return reply;
	const merged: MergedPage = {
		op: request.op,
		lines: [],
		dropped: 0,
		notes: 0,
	};
	await appendPage(merged, reply.result as unknown as PageRead, 0, (frame) =>
		readFrame(api, tab.id, frame, request),
	);
	return {
		ok: true,
		result: {
			tabUrl: tab.url,
			tree:
				request.op === "find"
					? formatFindMatches(merged, request.query)
					: formatElementTree(merged, request.interactive),
		},
	};
}
