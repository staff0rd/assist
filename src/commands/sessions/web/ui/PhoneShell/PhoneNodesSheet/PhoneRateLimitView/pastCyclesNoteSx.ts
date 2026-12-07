export const pastCyclesNoteSx = {
	px: 1.75,
	py: 2.25,
	textAlign: "center",
	color: "text.secondary",
	fontSize: 14,
} as const;

export const pastCyclesErrorSx = [
	pastCyclesNoteSx,
	{ color: "error.main" },
] as const;
