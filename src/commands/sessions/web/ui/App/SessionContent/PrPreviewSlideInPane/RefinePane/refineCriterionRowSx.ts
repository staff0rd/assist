export const refineCriterionRowSx = {
	display: "grid",
	gridTemplateColumns: "max-content minmax(0, 1fr) max-content",
	columnGap: 1,
	alignItems: "start",
	py: 0.75,
	borderTop: 1,
	borderColor: "divider",
	"&:first-of-type": { borderTop: 0 },
} as const;
