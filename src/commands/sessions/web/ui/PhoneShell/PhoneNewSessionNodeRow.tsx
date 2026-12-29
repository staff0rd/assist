import Box from "@mui/material/Box";
import { NewSessionNodeError } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/NewSessionNodeError";
import { NewSessionNodeSelector } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/NewSessionNodeSelector";
import type { NewSessionNode } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useNewSessionNode";

export function PhoneNewSessionNodeRow({
	node,
}: {
	node: NewSessionNode | undefined;
}) {
	if (!node) return null;
	return (
		<>
			<NewSessionNodeError node={node} />
			<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
				<NewSessionNodeSelector node={node} />
			</Box>
		</>
	);
}
