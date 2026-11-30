export const refineBodySx = {
	flex: 1,
	minHeight: 0,
	display: "grid",
	gridTemplateColumns: {
		xs: "minmax(0, 1fr)",
		md: "minmax(0, 1fr) minmax(0, 3fr)",
	},
	gridTemplateRows: {
		xs: "minmax(0, 1fr) minmax(0, 3fr)",
		md: "minmax(0, 1fr)",
	},
} as const;
