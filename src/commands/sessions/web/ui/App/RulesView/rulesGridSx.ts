import type { Theme } from "@mui/material/styles";

export function rulesGridSx(reviewing: boolean) {
	return (t: Theme) => ({
		display: "grid",
		gridTemplateColumns: {
			xs: "minmax(0, 1fr)",
			lg: reviewing ? `minmax(0, 1fr) ${t.spacing(45)}` : "minmax(0, 1fr)",
		},
		gap: 2,
		alignItems: "start",
	});
}
