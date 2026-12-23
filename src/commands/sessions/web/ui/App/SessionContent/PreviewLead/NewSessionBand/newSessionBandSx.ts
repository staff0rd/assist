import type { Theme } from "@mui/material/styles";
import { sessionTextSize } from "../../../sessionTextSize";

const wash = (t: Theme) => t.tokens.color.wash.accent;

const repo = {
	fontFamily: "fontFamilyMono",
	fontWeight: 600,
	lineHeight: 1.25,
	my: 0.5,
	overflowWrap: "anywhere",
} as const;

export const newSessionBandSx = {
	pane: {
		band: {
			flex: "none",
			p: 2,
			bgcolor: wash,
			borderTop: 1,
			borderBottom: 1,
			borderColor: "divider",
		},
		// why: the body text grows with the session text size, and the repo must stay the largest
		repo: {
			...repo,
			fontSize: (t: Theme) =>
				sessionTextSize(t.typography.h4.fontSize as string),
		},
	},
	card: {
		band: { flex: "none", p: 1.5, bgcolor: wash, borderRadius: "12px" },
		repo: { ...repo, fontSize: 20 },
	},
} as const;
