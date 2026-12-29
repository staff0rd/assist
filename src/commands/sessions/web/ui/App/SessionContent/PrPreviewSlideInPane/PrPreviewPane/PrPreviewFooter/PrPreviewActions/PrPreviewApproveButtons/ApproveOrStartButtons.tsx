import { Button, Tooltip } from "@mui/material";
import type { MouseEvent } from "react";
import type { PreviewStartTarget } from "../../../../../../../../../shared/PreviewDecision";
import { usePreviewPrimaryAction } from "../../../../../../usePreviewPrimaryAction";
import { withMacCtrlClick } from "../../../../../../withMacCtrlClick";
import { ApproveShortcuts } from "./ApproveShortcuts";
import { StartNodePicker } from "./StartNodePicker";
import { useApproveLabel } from "./useApproveLabel";
import { useStartNodeChoice } from "./useStartNodeChoice";

export function ApproveOrStartButtons({
	startOrigin,
	cwd,
	onApprove,
	onApproveAndStart,
}: {
	startOrigin?: string | undefined;
	cwd?: string | undefined;
	onApprove: () => void;
	onApproveAndStart: (startOn?: PreviewStartTarget, yolo?: boolean) => void;
}) {
	const primary = usePreviewPrimaryAction();
	const startNode = useStartNodeChoice(cwd, startOrigin);
	const label = useApproveLabel();
	const clickHandlers = withMacCtrlClick((e: MouseEvent) =>
		e.shiftKey ? onApproveAndStart(startNode.target, e.ctrlKey) : onApprove(),
	);
	return (
		<>
			{startNode.nodes && startNode.target && (
				<StartNodePicker
					nodes={startNode.nodes}
					options={startNode.options}
					selected={startNode.target.node}
					onPick={startNode.pick}
				/>
			)}
			<Tooltip describeChild title={<ApproveShortcuts />}>
				<Button
					color="primary"
					variant="contained"
					{...clickHandlers}
					{...primary}
				>
					{label}
				</Button>
			</Tooltip>
		</>
	);
}
