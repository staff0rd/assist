import type { ReactNode } from "react";
import type { CopyWhenEmpty } from "./copyWhenEmptyKeyDown";

export type AssistPopoverProps = {
	onSend: (instructions: string, button: number) => void;
	onClose: (restoreFocus: boolean) => void;
	placeholder?: string;
	error?: string;
	busy?: boolean;
	keepDraftOnBlur?: boolean;
	copyWhenEmpty?: CopyWhenEmpty;
	initialInstructions?: string;
	onInstructionsChange?: (instructions: string) => void;
	buttons?: string[];
	trailingButton?: ReactNode;
	footerText?: { busy?: string; hint?: string };
	children?: ReactNode;
};
