import Box from "@mui/material/Box";
import { modelLabel } from "../../../../modelLabel";
import type { SessionInfo } from "../../../../types";
import { sdkComposerSx } from "./sdkComposerSx";

export function SdkModelLabel({ session }: { session: SessionInfo }) {
	const model = session.reportedModel ?? session.model;
	return (
		<Box
			component="span"
			title={model ?? "The harness picks the model"}
			sx={[sdkComposerSx.model, !model && sdkComposerSx.defaultModel]}
		>
			{model ? modelLabel(model) : "Default model"}
		</Box>
	);
}
