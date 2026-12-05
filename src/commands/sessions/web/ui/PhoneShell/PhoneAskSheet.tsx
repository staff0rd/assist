import Box from "@mui/material/Box";
import { type ReactNode, useSyncExternalStore } from "react";
import type { AskFooter } from "./PhoneAskSheet/AskFooter";
import { askCardLayerSx, askSheetSx } from "./PhoneAskSheet/askSheetSx";
import { PhoneAskFooter } from "./PhoneAskSheet/PhoneAskFooter";
import type { PullStore } from "./PhoneAskSheet/createPullStore";

const still: PullStore = {
	get: () => 0,
	set: () => {},
	subscribe: () => () => {},
};

export function PhoneAskSheet({
	footer,
	collapsed,
	onExpand,
	pull: pullStore = still,
	children,
}: {
	footer: AskFooter | undefined;
	collapsed: boolean;
	onExpand: () => void;
	pull?: PullStore;
	children: ReactNode;
}) {
	const pull = useSyncExternalStore(pullStore.subscribe, pullStore.get);
	const collapsible = footer !== undefined;
	const hidden = collapsible && collapsed;
	const tug = hidden ? pull : 0;
	return (
		<Box
			sx={askSheetSx(collapsible, hidden, tug)}
			data-testid="phone-ask-sheet"
		>
			<Box sx={askCardLayerSx(collapsible, hidden)} inert={hidden}>
				{children}
			</Box>
			{footer && (
				<PhoneAskFooter
					footer={footer}
					collapsed={hidden}
					pull={tug}
					onExpand={onExpand}
				/>
			)}
		</Box>
	);
}
