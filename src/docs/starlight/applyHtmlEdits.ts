import type { DiffVisitorContext, NodeEdit } from "./applyEdit";
import { diffHtml, docsDiffClasses } from "./renderDiffBlock";
import type { MdastNode } from "./toDiffBlocks";
import type { HtmlUnit } from "./toDiffUnits";
import { withTagClass } from "./withTagClass";

function renderEdited(
	{ part }: HtmlUnit,
	{ mark, html = part.text }: NodeEdit,
): string {
	const className = mark && docsDiffClasses[mark];
	if (className && part.kind === "open") return withTagClass(html, className);
	if (className && part.kind === "run")
		return `<div class="${className}">${html}</div>`;
	return html;
}

export function applyHtmlEdits(
	edits: Map<HtmlUnit, NodeEdit>,
	ctx: DiffVisitorContext,
): void {
	const groups = new Set([...edits.keys()].map((unit) => unit.group));
	for (const group of groups)
		ctx.replaceNode(
			group[0].owner,
			group.flatMap((unit): MdastNode[] => {
				const edit = edits.get(unit);
				if (!edit) return [diffHtml(unit.part.text)];
				const self = diffHtml(renderEdited(unit, edit));
				return [...edit.before, self, ...edit.after];
			}),
		);
}
