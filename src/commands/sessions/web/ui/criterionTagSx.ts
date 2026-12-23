import type { ChangeTone } from "./changeEdgeSx";

const tagColor = {
	added: "success.main",
	removed: "error.main",
	changed: "text.secondary",
};

export const criterionTagSx = (tone: ChangeTone) => ({
	flex: "none",
	alignSelf: "center",
	px: 0.5,
	fontSize: "0.75rem",
	color: tagColor[tone],
	userSelect: "none",
});
