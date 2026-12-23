import { Button, Stack } from "@mui/material";
import type { PreviewStartTarget } from "../../../../../../../shared/PreviewDecision";
import { PrPreviewApproveButtons } from "./PrPreviewActions/PrPreviewApproveButtons";
import {
	PreviewToggles,
	type PreviewTogglesProps,
} from "./PrPreviewActions/PreviewToggles";

export function PrPreviewActions({
	commentCount,
	approveText,
	canStart,
	startOrigin,
	onApprove,
	cwd,
	onApproveAndStart,
	onReject,
	onRequestChanges,
	...toggles
}: PreviewTogglesProps & {
	commentCount: number;
	approveText: string;
	canStart: boolean;
	startOrigin?: string | undefined;
	onApprove: () => void;
	cwd?: string | undefined;
	onApproveAndStart: (startOn?: PreviewStartTarget, yolo?: boolean) => void;
	onReject: () => void;
	onRequestChanges: () => void;
}) {
	return (
		<Stack
			direction="row"
			spacing={1}
			sx={{
				px: 2,
				py: 1.5,
				alignItems: "center",
				justifyContent: "flex-end",
			}}
		>
			<PreviewToggles {...toggles} />
			<Button color="error" variant="outlined" onClick={onReject}>
				Reject
			</Button>
			{commentCount > 0 && (
				<Button color="warning" variant="tonal" onClick={onRequestChanges}>
					Request changes ({commentCount})
				</Button>
			)}
			<PrPreviewApproveButtons
				approveText={approveText}
				canStart={canStart}
				startOrigin={startOrigin}
				cwd={cwd}
				onApprove={onApprove}
				onApproveAndStart={onApproveAndStart}
			/>
		</Stack>
	);
}
