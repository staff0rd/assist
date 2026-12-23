import CloseIcon from "@mui/icons-material/Close";
import { IconButton, Tooltip } from "@mui/material";

const label = "Close without deciding";

export function PreviewCloseButton({ onClose }: { onClose: () => void }) {
	return (
		<Tooltip title={label}>
			<IconButton size="small" aria-label={label} onClick={onClose}>
				<CloseIcon fontSize="small" />
			</IconButton>
		</Tooltip>
	);
}
