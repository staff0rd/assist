import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import type { Ref } from "react";
import { ContextCategoryList } from "./ContextPopoverContent/ContextCategoryList";
import { ContextPopoverHeader } from "./ContextPopoverContent/ContextPopoverHeader";
import { ContextSummary } from "./ContextPopoverContent/ContextSummary";
import { ContextUnavailable } from "./ContextPopoverContent/ContextUnavailable";
import { useContextBreakdown } from "./ContextPopoverContent/useContextBreakdown";

const contentSx = (t: Theme) => ({
	width: t.tokens.density.contextPopover.width,
	maxWidth: "calc(100vw - 32px)",
});

export function ContextPopoverContent({
	ref,
	sessionId,
	usedPct,
}: {
	ref: Ref<HTMLElement>;
	sessionId: string;
	usedPct: number;
}) {
	const { reply, refresh } = useContextBreakdown(sessionId);
	const breakdown = reply?.ok ? reply.breakdown : undefined;

	return (
		<Box ref={ref} sx={contentSx}>
			<Box sx={{ px: 2, pt: 1.5, pb: 1.5 }}>
				<ContextPopoverHeader loading={!reply} onRefresh={refresh} />
				{reply?.ok !== false && (
					<ContextSummary breakdown={breakdown} usedPct={usedPct} />
				)}
			</Box>
			{reply?.ok === false ? (
				<ContextUnavailable reason={reply.reason} />
			) : (
				<ContextCategoryList breakdown={breakdown} />
			)}
		</Box>
	);
}
