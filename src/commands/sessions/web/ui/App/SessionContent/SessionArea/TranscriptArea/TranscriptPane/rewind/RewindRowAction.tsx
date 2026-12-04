import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import type { Theme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import { queuedRowActionsClassName } from "../../QueuedRowActions";

const actionSx = {
	ml: "auto",
	display: "inline-flex",
	"& .MuiIconButton-root:hover": {
		color: "error.main",
		bgcolor: (t: Theme) => t.tokens.color.wash.error,
	},
} as const;

export function RewindRowAction({ onClick }: { onClick: () => void }) {
	return (
		<Box component="span" className={queuedRowActionsClassName} sx={actionSx}>
			<Tooltip title="Delete">
				<IconButton
					size="small"
					aria-label="Delete message and everything after it"
					onClick={onClick}
				>
					<DeleteOutlinedIcon />
				</IconButton>
			</Tooltip>
		</Box>
	);
}
