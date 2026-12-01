import { buildElementTree } from "./buildElementTree";
import { pageRefs } from "./createRefMap";
import { findElements } from "./findElements";
import type { BrowserRequest } from "./types";

export function pageTree(request: BrowserRequest & { op: "read" | "find" }): {
	tree: string;
} {
	return {
		tree:
			request.op === "find"
				? findElements(document.body, pageRefs, request.query)
				: buildElementTree(document.body, pageRefs, {
						interactive: request.interactive,
					}),
	};
}
