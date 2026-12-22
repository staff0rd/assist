import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ContextBreakdownReply } from "../../../../../../../../../../../../shared/ContextBreakdown";

type Reason = Extract<ContextBreakdownReply, { ok: false }>["reason"];

const messages: Record<Reason, { title: string; body: string }> = {
	"no-query": {
		title: "No live context to read",
		body: "This session isn’t running an agent right now. The breakdown is available again once it resumes.",
	},
	"read-failed": {
		title: "Breakdown unavailable",
		body: "The session didn’t return its context usage. Refresh to try again.",
	},
};

export function ContextUnavailable({ reason }: { reason: Reason }) {
	const { title, body } = messages[reason];
	return (
		<Box role="status" sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
			<Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
				{title}
			</Typography>
			<Typography variant="body2" sx={{ color: "text.secondary" }}>
				{body}
			</Typography>
		</Box>
	);
}
