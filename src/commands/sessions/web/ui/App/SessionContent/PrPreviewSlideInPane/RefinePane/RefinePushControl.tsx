import { Button, Chip } from "@mui/material";
import type { RefineStoryStatus } from "./refineStoryStatus";

export function RefinePushControl({
	status,
	everPushed,
	pushing,
	onPush,
}: {
	status: RefineStoryStatus;
	everPushed: boolean;
	pushing: boolean;
	onPush: () => void;
}) {
	if (status === "pushed")
		return <Chip size="small" color="primary" label="Pushed" />;
	if (status !== "ok") return null;
	const label = everPushed ? "Push changes" : "Push to GitHub";
	return (
		<Button
			variant="contained"
			size="small"
			disabled={pushing}
			onClick={onPush}
		>
			{pushing ? "Preparing…" : label}
		</Button>
	);
}
