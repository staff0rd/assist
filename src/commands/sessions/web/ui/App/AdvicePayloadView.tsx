import Box from "@mui/material/Box";
import { useRepoSelectionContext } from "../useRepoSelectionContext";
import { PageShell } from "./PageShell";
import { PayloadHeader } from "./RulesView/PayloadHeader";
import { PayloadSectionNav } from "./RulesView/PayloadSectionNav";
import { PayloadText } from "./RulesView/PayloadText";
import { payloadBudget } from "./RulesView/payloadBudget";
import { useAdvicePayload } from "./RulesView/useAdvicePayload";

export function AdvicePayloadView() {
	const { selectedCwd } = useRepoSelectionContext();
	const payload = useAdvicePayload(selectedCwd, undefined);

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
				/>
			}
			isEmpty={payload.chars === 0}
			emptyMessage="assist sends no instructions for this repo."
			maxWidth="lg"
			sx={{ maxWidth: { lg: 1240 } }}
		>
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
		</PageShell>
	);
}
