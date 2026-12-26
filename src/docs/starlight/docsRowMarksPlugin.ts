import type { HastNode } from "./headingOf";
import { rowMarkAttribute } from "./rowMark";

type RowContext = {
	setProperty(node: HastNode, key: string, value: unknown): void;
	removeNode(node: HastNode): void;
};

export const docsRowMarksPlugin = {
	name: "assist-docs-row-marks",
	element: {
		filter: ["tr"],
		visit(row: HastNode, ctx: RowContext) {
			const inCells = row.children?.flatMap((cell) => cell.children ?? []);
			for (const mark of inCells ?? []) {
				const className = mark.properties?.[rowMarkAttribute];
				if (!className) continue;
				ctx.setProperty(row, "className", [className]);
				ctx.removeNode(mark);
			}
		},
	},
};
