import { runInFlightSession } from "../../../../../backlog/web/ui/components/runInFlightSession";
import type { BacklogItemSummary } from "../../../../../backlog/web/ui/types";
import type { SessionInfo } from "../../types";
import { PhoneSectionHeader } from "../PhoneSectionHeader";
import { PhoneBacklogRow } from "./PhoneBacklogRow";

export function PhoneBacklogSection({
	label,
	items,
	cwd,
	sessions,
}: {
	label: string;
	items: BacklogItemSummary[];
	cwd: string;
	sessions: SessionInfo[];
}) {
	return (
		<>
			<PhoneSectionHeader label={label} count={items.length} />
			{items.map((item) => (
				<PhoneBacklogRow
					key={item.id}
					item={item}
					cwd={cwd}
					running={!!runInFlightSession(sessions, item.id)}
				/>
			))}
		</>
	);
}
