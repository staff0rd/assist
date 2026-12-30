import Typography from "@mui/material/Typography";
import { harnessLabel } from "../../../../../../../../../../shared/harnessAdapters/harnessLabel";
import type { NewSessionHarness } from "../../usePrPane/useNewSessionSettings/useNewSessionHarness";

/** Says which harness runs instead when the selected node cannot run the wanted one. */
export function NewSessionHarnessFallback({
	harness,
}: {
	harness: NewSessionHarness | undefined;
}) {
	if (!harness?.missing) return null;
	const { missing, selected } = harness;
	return (
		<Typography
			role="status"
			variant="body2"
			color="text.secondary"
			sx={{ flexBasis: "100%" }}
		>
			{`${harnessLabel(missing.harness)} isn't available on ${missing.node}. This session will use ${harnessLabel(selected)}.`}
		</Typography>
	);
}
