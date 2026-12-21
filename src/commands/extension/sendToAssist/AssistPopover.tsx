import { Paper } from "@mui/material";
import { AssistInstructionsField } from "./AssistInstructionsField";
import { AssistPopoverButtons } from "./AssistPopoverButtons";
import { AssistPopoverFooter } from "./AssistPopoverFooter";
import type { AssistPopoverProps } from "./AssistPopoverProps";
import { popoverPaperSx } from "./popoverPaperSx";
import { useInstructions } from "./useInstructions";
import { usePopoverHandlers } from "./usePopoverHandlers";

export function AssistPopover({
	onSend,
	onClose,
	placeholder = "Instructions (optional)",
	error,
	busy = false,
	keepDraftOnBlur = false,
	copyWhenEmpty,
	initialInstructions = "",
	onInstructionsChange,
	buttons,
	trailingButton,
	footerText,
	children,
}: AssistPopoverProps) {
	const [instructions, changeInstructions] = useInstructions(
		initialInstructions,
		onInstructionsChange,
	);
	const { send, onKeyDown, onBlur } = usePopoverHandlers({
		instructions,
		onSend,
		onClose,
		busy,
		keepOpen: Boolean(error),
		keepDraftOnBlur,
		copyWhenEmpty,
	});

	return (
		<Paper
			sx={(theme) => ({ ...popoverPaperSx(theme), p: 1.5 })}
			onBlur={onBlur}
		>
			<AssistInstructionsField
				value={instructions}
				onChange={changeInstructions}
				onKeyDown={onKeyDown}
				placeholder={placeholder}
				error={Boolean(error)}
			/>
			{children}
			{buttons && (
				<AssistPopoverButtons
					labels={buttons}
					disabled={busy}
					onClick={send}
					trailing={trailingButton}
				/>
			)}
			<AssistPopoverFooter
				error={error}
				busy={busy}
				busyText={footerText?.busy}
				hint={footerText?.hint}
			/>
		</Paper>
	);
}
