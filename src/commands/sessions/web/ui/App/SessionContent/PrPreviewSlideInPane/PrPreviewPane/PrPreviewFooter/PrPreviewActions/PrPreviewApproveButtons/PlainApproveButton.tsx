import Button from "@mui/material/Button";
import { usePreviewPrimaryAction } from "../../../../../../usePreviewPrimaryAction";

export function PlainApproveButton({
	text,
	onApprove,
}: {
	text: string;
	onApprove: () => void;
}) {
	const primary = usePreviewPrimaryAction();
	return (
		<Button
			color="primary"
			variant="contained"
			onClick={onApprove}
			{...primary}
		>
			{text}
		</Button>
	);
}
