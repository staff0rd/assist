import { buildElementTree } from "./buildElementTree";
import { pageRefs } from "./createRefMap";
import { findElements } from "./findElements";
import { iframeAtRef } from "./iframeAtRef";
import type { BrowserRequest, PageRead } from "./types";

export function pageTree(
	request: BrowserRequest & { op: "read" | "find" },
): PageRead {
	if (request.op === "find")
		return findElements(document.body, pageRefs, request.query);
	if (request.frame) return iframeAtRef(pageRefs, request.frame);
	return buildElementTree(document.body, pageRefs, {
		interactive: request.interactive,
	});
}
