import type { MdastNode } from "./toDiffBlocks";

export const rowMarkAttribute = "data-assist-diff-row";

/** Carries a table row's class in its first cell for `docsRowMarksPlugin` to
 * move onto the row, as the renderer drops any property set on a row. */
export function rowMark(className: string): MdastNode {
	return {
		type: "docsDiffRow",
		data: { hName: "span", hProperties: { [rowMarkAttribute]: className } },
		children: [],
	};
}
