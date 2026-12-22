import type { browserApi } from "./browserApi";
import { formatElementTree } from "./formatElementTree";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { pushTreeLine } from "./pushTreeLine";
import { readFrame } from "./readFrame";
import type { BrowserReply, BrowserRequest, PageRead } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type ReadFrame = (frameId: number) => Promise<PageRead | undefined>;

type Output = Pick<PageRead, "lines" | "truncated">;

async function appendPage(
	output: Output,
	page: PageRead,
	depth: number,
	read: ReadFrame,
): Promise<void> {
	const append = (from: number, to?: number) => {
		for (const line of page.lines.slice(from, to))
			pushTreeLine(output, depth, line);
	};
	let next = 0;
	for (const frame of page.frames) {
		append(next, frame.line);
		next = frame.line;
		if (output.truncated) return;
		const embedded = await read(frame.frameId);
		if (embedded) await appendPage(output, embedded, depth + frame.depth, read);
	}
	append(next);
	output.truncated ||= page.truncated;
}

export async function readTab(
	api: Api,
	tab: { id: number; url: string },
	request: BrowserRequest & { op: "read" },
): Promise<BrowserReply> {
	const reply = probeReply(
		"read",
		tab.url,
		await probeTab(api, tab.id, request),
	);
	if (!reply.ok) return reply;
	const output: Output = { lines: [], truncated: false };
	await appendPage(output, reply.result as unknown as PageRead, 0, (frameId) =>
		readFrame(api, tab.id, frameId, request),
	);
	return {
		ok: true,
		result: {
			tabUrl: tab.url,
			tree: formatElementTree(output, request.interactive),
		},
	};
}
