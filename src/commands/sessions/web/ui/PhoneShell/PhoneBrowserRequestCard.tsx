import Box from "@mui/material/Box";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import { BrowserRequestBody } from "../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/BrowserRequestBody";
import { UnsentAlert } from "../App/SessionContent/PrPreviewSlideInPane/QuestionPane/UnsentAlert";
import type { QuestionDecision } from "../App/SessionContent/PrPreviewSlideInPane/QuestionPane/useQuestionPreview";
import { safeAreaInsets } from "../designSystem/safeAreaInsets";
import { PhoneBrowserRequestActions } from "./PhoneBrowserRequestCard/PhoneBrowserRequestActions";
import { PhoneBrowserRequestHeading } from "./PhoneBrowserRequestCard/PhoneBrowserRequestHeading";
import { PhoneSigninCard } from "./PhoneBrowserRequestCard/PhoneSigninCard";
import { usePhoneBrowserRequest } from "./PhoneBrowserRequestCard/usePhoneBrowserRequest";
import { phoneCardSx } from "./phoneCardSx";

export function PhoneBrowserRequestCard({
	preview,
	node,
	keyboardOpen,
	onDecision,
}: {
	preview: PrPreview;
	node?: string;
	keyboardOpen: boolean;
	onDecision: QuestionDecision;
}) {
	const model = usePhoneBrowserRequest(preview, onDecision);
	const { request } = model;
	const pb = keyboardOpen ? 1.5 : `calc(${safeAreaInsets.bottom} + 12px)`;

	if (request?.signin)
		return (
			<PhoneSigninCard
				heading={model.heading}
				request={request}
				signin={request.signin}
				node={node}
				unsent={model.unsent}
				pb={pb}
				onDecline={() => model.actions.onAnswer("deny")}
			/>
		);

	return (
		<Box sx={{ ...phoneCardSx, pb }} data-testid="phone-browser-request-card">
			<PhoneBrowserRequestHeading {...model.heading} />
			{request && <BrowserRequestBody request={request} />}
			<Box sx={{ flex: 1 }} />
			{model.unsent && <UnsentAlert />}
			<PhoneBrowserRequestActions {...model.actions} />
		</Box>
	);
}
