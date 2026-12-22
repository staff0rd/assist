import type { Theme } from "@mui/material/styles";

export const markSx = (t: Theme) => ({
	bgcolor: t.tokens.color.mark.background,
	color: t.tokens.color.mark.text,
	borderRadius: `${t.tokens.radius.sm / 2}px`,
	px: 0.125,
});
