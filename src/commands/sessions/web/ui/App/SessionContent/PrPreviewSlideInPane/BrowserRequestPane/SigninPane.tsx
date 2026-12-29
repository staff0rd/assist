import type { BrowserRequestDetails } from "../../../../../../shared/browserRequestSchema";
import type { PrPreview } from "../../../../../../shared/SessionInfoBase";
import { BrowserRequestFacts } from "./BrowserRequestFacts";
import { RequestPaneLayout } from "./RequestPaneLayout";
import { SigninActions } from "./SigninActions";
import { SigninFields } from "./SigninFields";
import { type SigninAsk, useSigninForm } from "./useSigninForm";

export function SigninPane({
	preview,
	request,
	signin,
	onShow,
	onDecline,
	onClose,
}: {
	preview: PrPreview;
	request: BrowserRequestDetails;
	signin: SigninAsk;
	onShow: (() => void) | undefined;
	onDecline: () => void;
	onClose: () => void;
}) {
	const form = useSigninForm(signin);
	return (
		<RequestPaneLayout
			preview={preview}
			onClose={onClose}
			onSubmit={form.submit}
			actions={
				<SigninActions form={form} onShow={onShow} onDecline={onDecline} />
			}
		>
			<BrowserRequestFacts request={request} />
			<SigninFields host={signin.host} form={form} />
		</RequestPaneLayout>
	);
}
