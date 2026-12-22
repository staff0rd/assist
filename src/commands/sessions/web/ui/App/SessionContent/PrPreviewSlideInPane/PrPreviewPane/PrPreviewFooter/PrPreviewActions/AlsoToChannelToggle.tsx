import Stack from "@mui/material/Stack";
import { ChainToggle } from "./PrPreviewChainToggles/ChainToggle";

export function AlsoToChannelToggle({
	alsoToChannel,
	onChange,
}: {
	alsoToChannel: boolean | undefined;
	onChange: (alsoToChannel: boolean) => void;
}) {
	if (alsoToChannel === undefined) return null;
	return (
		<Stack direction="row" sx={{ mr: "auto" }}>
			<ChainToggle
				label="Also send to channel"
				title="Post this thread reply to the channel as well"
				checked={alsoToChannel}
				onChange={onChange}
			/>
		</Stack>
	);
}
