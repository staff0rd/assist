import { Box, Divider, Stack } from "@mui/material";
import { useMemo } from "react";
import { parseBrowserRequestBody } from "../../../../../shared/parseBrowserRequestBody";
import { useShowBrowserPrompt } from "../../../useShowBrowserPrompt";
import { PrPreviewHeader } from "../PrPreviewHeader";
import { prPreviewPaneSx } from "../prPreviewPaneSx";
import { BrowserRequestActions } from "./BrowserRequestPane/BrowserRequestActions";
import { BrowserRequestBody } from "./BrowserRequestPane/BrowserRequestBody";
import { browserRequestChoices } from "./BrowserRequestPane/browserRequestChoices";
import { browserRequestHandlers } from "./BrowserRequestPane/browserRequestHandlers";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";

export function BrowserRequestPane({
	preview,
	session,
	onDecision,
}: Pick<PrPreviewPaneProps, "preview" | "session" | "onDecision">) {
	const request = useMemo(
		() => parseBrowserRequestBody(preview.body),
		[preview.body],
	);
	const showBrowserPrompt = useShowBrowserPrompt();
	const { onAnswer, onClose } = browserRequestHandlers(onDecision);
	const onShow = session
		? () => void showBrowserPrompt(session.id, request?.prompt)
		: undefined;

	return (
		<Box sx={prPreviewPaneSx}>
			<PrPreviewHeader preview={preview} draft={false} onClose={onClose} />
			<Divider />
			<Stack
				spacing={2}
				sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}
			>
				{request && <BrowserRequestBody request={request} />}
			</Stack>
			<Divider />
			<BrowserRequestActions
				choices={browserRequestChoices(request)}
				onShow={onShow}
				onAnswer={onAnswer}
			/>
		</Box>
	);
}
