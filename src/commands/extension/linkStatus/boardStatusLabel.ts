import type {
	BoardColor,
	BoardStatus,
} from "../../sessions/web/linkStatus/LinkState";

export const BOARD_LABEL_ATTR = "data-assist-link-board";

type LabelColors = { role: string; fg: string; bg: string; border: string };

const GRAY: LabelColors = {
	role: "neutral",
	fg: "#59636e",
	bg: "#818b981f",
	border: "#d1d9e0b3",
};

const labelColors: Record<BoardColor, LabelColors> = {
	GRAY,
	BLUE: { role: "accent", fg: "#0969da", bg: "#ddf4ff", border: "#54aeff66" },
	GREEN: { role: "success", fg: "#1a7f37", bg: "#dafbe1", border: "#4ac26b66" },
	YELLOW: {
		role: "attention",
		fg: "#9a6700",
		bg: "#fff8c5",
		border: "#d4a72c66",
	},
	ORANGE: { role: "severe", fg: "#bc4c00", bg: "#fff1e5", border: "#fb8f4466" },
	RED: { role: "danger", fg: "#d1242f", bg: "#ffebe9", border: "#ff818266" },
	PINK: { role: "sponsors", fg: "#bf3989", bg: "#ffeff7", border: "#ff80c866" },
	PURPLE: { role: "done", fg: "#8250df", bg: "#fbefff", border: "#c297ff66" },
};

export function boardStatusLabel({
	name,
	color,
	project,
}: BoardStatus): HTMLSpanElement {
	const { role, fg, bg, border } = labelColors[color] ?? GRAY;
	const label = document.createElement("span");
	label.setAttribute(BOARD_LABEL_ATTR, "");
	label.title = `${name} on ${project}`;
	label.textContent = name;
	label.setAttribute(
		"style",
		[
			"display: inline-block",
			"margin-left: 6px",
			"padding: 0 7px",
			`border: 1px solid var(--borderColor-${role}-muted, ${border})`,
			"border-radius: 999px",
			`background: var(--bgColor-${role}-muted, ${bg})`,
			`color: var(--fgColor-${role}, ${fg})`,
			"font-size: 12px",
			"font-weight: 500",
			"line-height: 18px",
			"vertical-align: 1px",
		].join("; "),
	);
	return label;
}
