import Box from "@mui/material/Box";
import type { BrowserRequestDetails } from "../../../../shared/browserRequestSchema";
import { BrowserRequestFacts } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/BrowserRequestFacts";
import { SigninButtons } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/SigninButtons";
import { SigninFields } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/SigninFields";
import {
	type SigninAsk,
	useSigninForm,
} from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/useSigninForm";
import { UnsentAlert } from "../../App/SessionContent/PrPreviewSlideInPane/QuestionPane/UnsentAlert";
import type { PhoneCardHeadProps } from "../PhoneCardHead";
import { phoneCardSx } from "../phoneCardSx";
import { PhoneBrowserRequestHeading } from "./PhoneBrowserRequestHeading";
import { phoneChoiceSx } from "./phoneChoiceSx";

export function PhoneSigninCard({
	heading,
	request,
	signin,
	node,
	unsent,
	pb,
	onDecline,
}: {
	heading: PhoneCardHeadProps & { title: string };
	request: BrowserRequestDetails;
	signin: SigninAsk;
	node: string | undefined;
	unsent: boolean;
	pb: number | string;
	onDecline: () => void;
}) {
	const form = useSigninForm(signin, node);
	return (
		<Box
			component="form"
			onSubmit={form.submit}
			sx={{ ...phoneCardSx, pb }}
			data-testid="phone-signin-card"
		>
			<PhoneBrowserRequestHeading
				{...heading}
				disabled={heading.disabled || form.busy}
				eyebrow="Sign-in request"
			/>
			<BrowserRequestFacts request={request} />
			<SigninFields host={signin.host} form={form} />
			<Box sx={{ flex: 1 }} />
			{unsent && <UnsentAlert />}
			<Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
				<SigninButtons
					form={form}
					disabled={heading.disabled}
					sx={phoneChoiceSx}
					onDecline={onDecline}
				/>
			</Box>
		</Box>
	);
}
