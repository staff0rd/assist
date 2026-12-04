import Button from "@mui/material/Button";
import type { MouseEvent } from "react";

export type FooterProps = {
	submitLabel: string;
	disabled?: boolean;
	loading?: boolean;
	clickHandlers?: {
		onClick: (e: MouseEvent<HTMLButtonElement>) => void;
		onContextMenu: (e: MouseEvent<HTMLButtonElement>) => void;
	};
};

export const FOOTER_HINTS = [
	["Enter", "start"],
	["Shift+Enter", "newline"],
	["Shift+click", "start & open"],
	["Shift+Ctrl+click", "start, open & yolo"],
	["Esc", "close"],
] as const;

export function SubmitButton({
	submitLabel,
	disabled = false,
	loading = false,
	clickHandlers,
}: FooterProps) {
	return (
		<Button
			type="submit"
			{...clickHandlers}
			variant="contained"
			disabled={disabled}
			loading={loading}
		>
			{submitLabel}
		</Button>
	);
}
