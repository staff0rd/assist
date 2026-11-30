import { Button, Stack } from "@mui/material";

export function RefinePushActions({
	approve,
	pushing,
	onApprove,
	onCancel,
}: {
	approve: string | undefined;
	pushing: boolean;
	onApprove: () => void;
	onCancel: () => void;
}) {
	return (
		<Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
			<Button variant="outlined" onClick={onCancel}>
				{approve ? "Cancel" : "Back to story"}
			</Button>
			{approve && (
				<Button variant="contained" disabled={pushing} onClick={onApprove}>
					{pushing ? "Writing…" : approve}
				</Button>
			)}
		</Stack>
	);
}
