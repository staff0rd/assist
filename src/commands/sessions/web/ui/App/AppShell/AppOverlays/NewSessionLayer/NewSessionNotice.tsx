import Alert from "@mui/material/Alert";
import type { Theme } from "@mui/material/styles";
import type { ReactNode } from "react";

const tones = {
	error: {
		bgcolor: (t: Theme) => t.tokens.color.wash.error,
		color: "text.primary",
	},
	warning: {
		bgcolor: (t: Theme) => t.tokens.color.wash.warning,
		color: "text.primary",
	},
	waiting: {
		bgcolor: (t: Theme) => t.tokens.color.raised,
		color: "text.secondary",
	},
} as const;

const noticeSx = {
	mx: 1.5,
	mb: 1.5,
	px: 1.5,
	py: "9px",
	gap: "9px",
	fontSize: 13,
	lineHeight: 1.5,
	borderRadius: (t: Theme) => `${t.tokens.radius.sm}px`,
	"& .MuiAlert-icon": { p: 0, mr: 0, mt: "1px", fontSize: 18 },
	"& .MuiAlert-message": { p: 0, minWidth: 0, overflowWrap: "anywhere" },
} as const;

/** A line above the start button about what starting will do, or why it can't. */
export function NewSessionNotice({
	tone,
	children,
}: {
	tone: keyof typeof tones;
	children: ReactNode;
}) {
	return (
		<Alert
			severity={tone === "waiting" ? "info" : tone}
			icon={tone === "waiting" ? false : undefined}
			role={tone === "error" ? "alert" : "status"}
			sx={{ ...noticeSx, ...tones[tone] }}
		>
			{children}
		</Alert>
	);
}
