import { Box, Divider, Stack } from "@mui/material";
import type { FormEvent, ReactNode } from "react";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { PrPreviewHeader } from "../../PrPreviewHeader";
import { prPreviewPaneSx } from "../../prPreviewPaneSx";

/** A browser request's header, scrolling body and actions; a form when given `onSubmit`. */
export function RequestPaneLayout({
	preview,
	actions,
	children,
	onClose,
	onSubmit,
}: {
	preview: PrPreview;
	actions: ReactNode;
	children: ReactNode;
	onClose: () => void;
	onSubmit?: (event: FormEvent) => void;
}) {
	return (
		<Box
			component={onSubmit ? "form" : "div"}
			onSubmit={onSubmit}
			sx={prPreviewPaneSx}
		>
			<PrPreviewHeader preview={preview} draft={false} onClose={onClose} />
			<Divider />
			<Stack
				spacing={2}
				sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}
			>
				{children}
			</Stack>
			<Divider />
			{actions}
		</Box>
	);
}
