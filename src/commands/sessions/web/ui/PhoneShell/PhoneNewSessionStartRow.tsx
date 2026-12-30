import Box from "@mui/material/Box";
import { NewSessionNotices } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/NewSessionNotices";
import { NewSessionHarnessPicker } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/NewSessionHarnessPicker";
import { NewSessionNodeSelector } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/NewSessionNodeSelector";
import type { NewSessionHarness } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useNewSessionNode";

const rowSx = {
	display: "flex",
	flexWrap: "wrap",
	justifyContent: "flex-end",
	gap: 1,
} as const;

export function PhoneNewSessionStartRow({
	node,
	harness,
}: {
	node: NewSessionNode | undefined;
	harness: NewSessionHarness | undefined;
}) {
	const pickable = harness && harness.harnesses.length > 1;
	return (
		<>
			<NewSessionNotices node={node} harness={harness} />
			{(node || pickable) && (
				<Box sx={rowSx}>
					{pickable && <NewSessionHarnessPicker harness={harness} />}
					{node && <NewSessionNodeSelector node={node} />}
				</Box>
			)}
		</>
	);
}
