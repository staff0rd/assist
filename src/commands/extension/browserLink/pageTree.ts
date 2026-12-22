import { buildElementTree } from "./buildElementTree";
import { pageRefs } from "./createRefMap";
import { findElements } from "./findElements";
import type { BrowserRequest, PageRead } from "./types";

export function pageTree(
	request: BrowserRequest & { op: "read" | "find" },
): PageRead | { tree: string } {
	return request.op === "find"
		? { tree: findElements(document.body, pageRefs, request.query) }
		: buildElementTree(document.body, pageRefs, {
				interactive: request.interactive,
			});
}
