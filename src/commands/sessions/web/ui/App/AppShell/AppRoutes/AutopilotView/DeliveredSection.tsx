import Button from "@mui/material/Button";
import { useState } from "react";
import type { AutopilotItemView } from "../../../../../autopilot/AutopilotItemView";
import { DeliveredRow } from "./DeliveredRow";
import { ItemSection } from "./ItemSection";
import { pageDelivered } from "./pageDelivered";

const FIRST = 10;

export function DeliveredSection({
	delivered,
	cwd,
	busy,
	onResume,
}: {
	delivered: AutopilotItemView[];
	cwd: string;
	busy: boolean;
	onResume: (itemId: number) => void;
}) {
	const [all, setAll] = useState(false);
	const { shown, hasMore } = pageDelivered(delivered, FIRST, all);
	return (
		<ItemSection
			title="Delivered"
			count={delivered.length}
			empty="Nothing delivered yet."
		>
			{shown.map((item) => (
				<DeliveredRow
					key={item.id}
					item={item}
					cwd={cwd}
					busy={busy}
					onResume={() => onResume(item.id)}
				/>
			))}
			{hasMore && (
				<Button size="small" sx={{ m: 1 }} onClick={() => setAll(!all)}>
					{all
						? `Show the latest ${FIRST}`
						: `Show all ${delivered.length} delivered`}
				</Button>
			)}
		</ItemSection>
	);
}
