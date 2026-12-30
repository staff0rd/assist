import { Stack } from "@mui/material";
import type { PreviewStartTarget } from "../../../../../../../shared/PreviewDecision";
import type { NewSessionHarness } from "../usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "../usePrPane/useNewSessionSettings/useNewSessionNode";
import { NewSessionNotices } from "./PrPreviewActions/NewSessionNotices";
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
	newSessionHarness,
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
	newSessionHarness?: NewSessionHarness | undefined;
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
			<NewSessionNotices node={newSessionNode} harness={newSessionHarness} />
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
				newSessionHarness={newSessionHarness}
				onApprove={onApprove}
				onApproveAndStart={onApproveAndStart}
			/>
		</Stack>
	);
}
