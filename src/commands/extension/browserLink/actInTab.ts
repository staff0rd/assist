import type { browserApi } from "./browserApi";
import { probeRefFrame } from "./probeRefFrame";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { settledTabUrl } from "./settledTabUrl";
import type { ActionRequest, BrowserReply, BrowserRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function actInTab(
	api: Api,
	tab: { id: number; url: string },
	request: BrowserRequest & ActionRequest,
): Promise<BrowserReply> {
	const reply = probeReply(
		request.op,
		tab.url,
		request.ref === undefined
			? await probeTab(api, tab.id, request)
			: await probeRefFrame(api, tab.id, request, request.ref),
	);
	if (!reply.ok) return reply;
	return {
		ok: true,
		result: { tabUrl: await settledTabUrl(api, tab.id, tab.url) },
	};
}
