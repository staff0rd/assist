import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useState } from "react";
import type { AutopilotItemView } from "../../../autopilot/AutopilotItemView";
import { pageDelivered } from "../../App/AppShell/AppRoutes/AutopilotView/pageDelivered";
import { PhoneSectionHeader } from "../PhoneSectionHeader";
import { DeliveredItem } from "./DeliveredItem";
import type { PhoneItemHandlers } from "./PhoneItemHandlers";
import { phoneItemButtonSx } from "./phoneItemButtonSx";
import { phoneItemSx as sx } from "./phoneItemSx";
import { phoneRunSx } from "./phoneRunSx";

const FIRST = 5;

export function PhoneDeliveredSection({
	delivered,
	handlers,
}: {
	delivered: AutopilotItemView[];
	handlers: PhoneItemHandlers;
}) {
	const [all, setAll] = useState(false);
	const { shown, hasMore } = pageDelivered(delivered, FIRST, all);
	return (
		<section aria-label="Delivered">
			<PhoneSectionHeader label="Delivered" count={delivered.length} />
			{shown.map((item) => (
				<DeliveredItem key={item.id} item={item} handlers={handlers} />
			))}
			{delivered.length === 0 && (
				<Box sx={sx.empty}>Nothing delivered yet.</Box>
			)}
			{hasMore && (
				<Button
					sx={[phoneItemButtonSx.tonal, phoneRunSx.more]}
					onClick={() => setAll(!all)}
				>
					{all
						? `Show the latest ${FIRST}`
						: `Show all ${delivered.length} delivered`}
				</Button>
			)}
		</section>
	);
}
