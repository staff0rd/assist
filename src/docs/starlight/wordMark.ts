import type { ProseLayer } from "./nestProse";

const marks = {
	added: { type: "docsDiffIns", hName: "ins", className: "assist-diff-ins" },
	removed: { type: "delete", hName: "del", className: "assist-diff-del" },
};

export function wordMark(
	change: keyof typeof marks,
	index: number,
): ProseLayer {
	const { type, hName, className } = marks[change];
	return {
		key: `${change}#${index}`,
		wrap: (children) => ({
			type,
			data: { hName, hProperties: { className: [className] } },
			children,
		}),
	};
}
