import Box from "@mui/material/Box";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { CommentSentSnackbar } from "../CommentSentSnackbar";
import { PayloadSectionNav } from "./PayloadSectionNav";
import { PayloadText } from "./PayloadText";
import type { RuleComments } from "./useRuleComments";

type Props = { payload: AdvicePayload; comments: RuleComments };

export function PayloadBody({ payload, comments }: Props) {
	return (
		<>
			<CommentSentSnackbar
				sessionName={comments.sent?.to ?? null}
				subject={comments.sent?.subject}
				onClose={comments.clearSent}
			/>
			<Box
				sx={{
					display: "flex",
					flexWrap: "wrap",
					gap: 2,
					alignItems: "flex-start",
				}}
			>
				<PayloadSectionNav payload={payload} />
				<PayloadText payload={payload} />
			</Box>
		</>
	);
}
