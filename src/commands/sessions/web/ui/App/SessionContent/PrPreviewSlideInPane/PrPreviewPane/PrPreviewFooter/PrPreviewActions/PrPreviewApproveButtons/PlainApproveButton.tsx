import Button from "@mui/material/Button";
import { usePreviewPrimaryAction } from "../../../../../../usePreviewPrimaryAction";

export function PlainApproveButton({
	text,
	onApprove,
	disabled = false,
}: {
	text: string;
	onApprove: () => void;
	disabled?: boolean;
}) {
	const primary = usePreviewPrimaryAction();
	return (
		<Button
			color="primary"
			variant="contained"
			onClick={onApprove}
			disabled={disabled}
			{...primary}
		>
			{text}
		</Button>
	);
}
