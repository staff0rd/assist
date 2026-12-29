import { useMemo } from "react";
import { parseBrowserRequestBody } from "../../../../../shared/parseBrowserRequestBody";
import { useShowBrowserPrompt } from "../../../useShowBrowserPrompt";
import { BrowserRequestActions } from "./BrowserRequestPane/BrowserRequestActions";
import { BrowserRequestBody } from "./BrowserRequestPane/BrowserRequestBody";
import { browserRequestChoices } from "./BrowserRequestPane/browserRequestChoices";
import { browserRequestHandlers } from "./BrowserRequestPane/browserRequestHandlers";
import { RequestPaneLayout } from "./BrowserRequestPane/RequestPaneLayout";
import { SigninPane } from "./BrowserRequestPane/SigninPane";
import type { PrPreviewPaneProps } from "./PrPreviewPaneProps";

type Props = Pick<PrPreviewPaneProps, "preview" | "session" | "onDecision">;

export function BrowserRequestPane({ preview, session, onDecision }: Props) {
	const request = useMemo(
		() => parseBrowserRequestBody(preview.body),
		[preview.body],
	);
	const showBrowserPrompt = useShowBrowserPrompt();
	const { onAnswer, onClose } = browserRequestHandlers(onDecision);
	const onShow = session
		? () => void showBrowserPrompt(session.id, request?.prompt)
		: undefined;

	if (request?.signin)
		return (
			<SigninPane
				preview={preview}
				request={request}
				signin={request.signin}
				node={session?.node}
				onShow={onShow}
				onDecline={() => onAnswer("deny")}
				onClose={onClose}
			/>
		);

	return (
		<RequestPaneLayout
			preview={preview}
			onClose={onClose}
			actions={
				<BrowserRequestActions
					choices={browserRequestChoices(request)}
					onShow={onShow}
					onAnswer={onAnswer}
				/>
			}
		>
			{request && <BrowserRequestBody request={request} />}
		</RequestPaneLayout>
	);
}
