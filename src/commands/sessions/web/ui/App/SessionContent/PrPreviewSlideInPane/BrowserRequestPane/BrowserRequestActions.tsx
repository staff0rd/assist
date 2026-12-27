import { Box, Button, Stack } from "@mui/material";
import { usePreviewPrimaryAction } from "../../../usePreviewPrimaryAction";

export function BrowserRequestActions({
	canAllow,
	onShow,
	onDeny,
	onAllow,
}: {
	canAllow: boolean;
	onShow?: (() => void) | undefined;
	onDeny: () => void;
	onAllow: () => void;
}) {
	const primary = usePreviewPrimaryAction();
	return (
		<Stack direction="row" spacing={1} sx={{ px: 2, py: 1.5 }}>
			{onShow && <Button onClick={onShow}>Show in Firefox</Button>}
			<Box sx={{ flex: 1 }} />
			<Button color="error" variant="outlined" onClick={onDeny}>
				Deny
			</Button>
			{canAllow && (
				<Button variant="contained" onClick={onAllow} {...primary}>
					Allow
				</Button>
			)}
		</Stack>
	);
}
