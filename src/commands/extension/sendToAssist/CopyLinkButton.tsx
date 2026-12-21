import LinkIcon from "@mui/icons-material/Link";
import { Button } from "@mui/material";

export function CopyLinkButton({
	busy,
	onClick,
}: {
	busy: boolean;
	onClick: () => void;
}) {
	return (
		<Button
			size="small"
			variant="text"
			startIcon={<LinkIcon />}
			title="Copy a link to this email"
			disabled={busy}
			sx={{ ml: "auto !important" }}
			onMouseDown={(event) => event.preventDefault()}
			onClick={onClick}
		>
			{busy ? "Copying…" : "Copy link"}
		</Button>
	);
}
