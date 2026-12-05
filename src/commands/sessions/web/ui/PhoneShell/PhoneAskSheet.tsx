import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import type { AskFooter } from "./PhoneAskSheet/AskFooter";
import { askCardLayerSx, askSheetSx } from "./PhoneAskSheet/askSheetSx";
import { PhoneAskFooter } from "./PhoneAskSheet/PhoneAskFooter";

export function PhoneAskSheet({
	footer,
	collapsed,
	onExpand,
	children,
}: {
	footer: AskFooter | undefined;
	collapsed: boolean;
	onExpand: () => void;
	children: ReactNode;
}) {
	const collapsible = footer !== undefined;
	const hidden = collapsible && collapsed;
	return (
		<Box sx={askSheetSx(collapsible, hidden)} data-testid="phone-ask-sheet">
			<Box sx={askCardLayerSx(collapsible, hidden)} inert={hidden}>
				{children}
			</Box>
			{footer && (
				<PhoneAskFooter
					footer={footer}
					collapsed={hidden}
					onExpand={onExpand}
				/>
			)}
		</Box>
	);
}
