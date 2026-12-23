import type { Theme } from "@mui/material/styles";

export const struckSx = (t: Theme) => ({
	textDecoration: "line-through",
	textDecorationColor: t.palette.error.main,
});
