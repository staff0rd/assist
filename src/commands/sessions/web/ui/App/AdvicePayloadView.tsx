import type { SessionSocket } from "../useSessionSocket";
import { useRepoSelectionContext } from "../useRepoSelectionContext";
import { PageShell } from "./PageShell";
import { PayloadBody } from "./RulesView/PayloadBody";
import { PayloadHeader } from "./RulesView/PayloadHeader";
import { payloadBudget } from "./RulesView/payloadBudget";
import { shorteningAction } from "./RulesView/shorteningAction";
import { useAdvicePayload } from "./RulesView/useAdvicePayload";
import { useShorteningLauncher } from "./RulesView/useShorteningLauncher";

type Props = { createHarnessSession: SessionSocket["createHarnessSession"] };

export function AdvicePayloadView({ createHarnessSession }: Props) {
	const { selectedCwd } = useRepoSelectionContext();
	const payload = useAdvicePayload(selectedCwd, undefined);
	const launch = useShorteningLauncher(selectedCwd, createHarnessSession);

	if (!payload)
		return (
			<PageShell
				loading={Boolean(selectedCwd)}
				isEmpty
				emptyMessage="Select a repo to see its session instructions."
			>
				{null}
			</PageShell>
		);

	return (
		<PageShell
			header={
				<PayloadHeader
					cwd={selectedCwd}
					markdown={payload.markdown}
					budget={payloadBudget(payload)}
					shortening={shorteningAction(launch, payload)}
				/>
			}
			isEmpty={payload.chars === 0}
			emptyMessage="assist sends no instructions for this repo."
			maxWidth="lg"
			sx={{ maxWidth: { lg: 1240 } }}
		>
			<PayloadBody payload={payload} />
		</PageShell>
	);
}
