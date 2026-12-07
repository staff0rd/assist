import type { SeedingInstall } from "../../../../../../shared/SeedingInstall";
import { useElapsed } from "../SessionAreaTopBar/ActiveSessionTopBar/SessionTopBar/SessionTopBarControls/SessionTopBarElapsed/useElapsed";
import { SdkTailRow } from "./SdkTailRow";
import { WorkflowOutput } from "./WorkflowOutput";

export function SdkSeedingRows({
	seeding,
	install,
}: {
	seeding: string;
	install?: SeedingInstall;
}) {
	const elapsed = useElapsed(0, install?.startedAt ?? null);
	return (
		<>
			<SdkTailRow text={seeding} suffix={install ? elapsed : undefined} />
			{install && (
				<WorkflowOutput lines={install.lines} label="Install output" />
			)}
		</>
	);
}
