import { Stack } from "@mui/material";
import type { PreviewStartTarget } from "../../../../../../../shared/PreviewDecision";
import type { NewSessionNode } from "../usePrPane/useNewSessionSettings/useNewSessionNode";
import { NewSessionNodeError } from "./PrPreviewActions/NewSessionNodeError";
import { PrPreviewApproveButtons } from "./PrPreviewActions/PrPreviewApproveButtons";
import { PrPreviewRejectButtons } from "./PrPreviewActions/PrPreviewRejectButtons";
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
	newSessionNode,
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
	newSessionNode?: NewSessionNode | undefined;
	onApproveAndStart: (startOn?: PreviewStartTarget, yolo?: boolean) => void;
	onReject: () => void;
	onRequestChanges: () => void;
}) {
	return (
		<Stack
			direction="row"
			spacing={1}
			useFlexGap
			sx={{
				px: 2,
				py: 1.5,
				alignItems: "center",
				flexWrap: "wrap",
				justifyContent: "flex-end",
			}}
		>
			<NewSessionNodeError node={newSessionNode} />
			<PreviewToggles {...toggles} />
			<PrPreviewRejectButtons
				commentCount={commentCount}
				onReject={onReject}
				onRequestChanges={onRequestChanges}
			/>
			<PrPreviewApproveButtons
				approveText={approveText}
				canStart={canStart}
				startOrigin={startOrigin}
				cwd={cwd}
				newSessionNode={newSessionNode}
				onApprove={onApprove}
				onApproveAndStart={onApproveAndStart}
			/>
		</Stack>
	);
}
