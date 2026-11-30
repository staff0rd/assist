import { Typography } from "@mui/material";
import type { RefineLastEvent } from "./useRefineEvents";

const PREFIX = {
	sending: "Sending to agent",
	sent: "Sent to agent",
	failed: "Not sent to agent",
} as const;

export function RefineLastEventText({
	event,
}: {
	event: RefineLastEvent | null;
}) {
	if (!event) return null;
	const text = `${PREFIX[event.status]}: ${event.label}${event.error ? ` (${event.error})` : ""}`;
	return (
		<Typography
			variant="caption"
			aria-label="Last event sent to the agent"
			noWrap
			title={text}
			sx={{
				color: event.status === "failed" ? "error.main" : "text.secondary",
			}}
		>
			{text}
		</Typography>
	);
}
