import Box from "@mui/material/Box";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { PayloadSectionNav } from "./PayloadSectionNav";
import { PayloadText } from "./PayloadText";

export function PayloadBody({ payload }: { payload: AdvicePayload }) {
	return (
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
	);
}
