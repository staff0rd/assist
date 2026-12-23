import { findPlacementLine } from "./findPlacementLine";
import { renderCommandRule } from "./renderCommandRule";

export function placeCommandRule(content: string, after: string, rule: string) {
	const raw = content.split("\n");
	const lines = raw.map((l) => l.replace(/\r$/, ""));
	const found = findPlacementLine(lines, after);
	if (!found.ok) return found;

	const { index } = found;
	const line = lines[index];
	const { indent, written, asListItem } = renderCommandRule(line, rule);
	const cr = content.includes("\r\n") ? "\r" : "";
	const needsGapBelow = !asListItem && (lines[index + 1] ?? "").trim() !== "";
	const inserted = [
		...(asListItem ? [] : [""]),
		indent + written,
		...(needsGapBelow ? [""] : []),
	];
	const isLast = index === raw.length - 1;
	const block = [line, ...inserted].map((l, i) =>
		isLast && i === inserted.length ? l : l + cr,
	);
	return {
		ok: true as const,
		placement: {
			line: line.trim(),
			written,
			asListItem,
			content: [...raw.slice(0, index), ...block, ...raw.slice(index + 1)].join(
				"\n",
			),
		},
	};
}
