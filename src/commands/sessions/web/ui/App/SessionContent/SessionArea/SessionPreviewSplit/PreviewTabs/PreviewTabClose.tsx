import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";

/** A span, not a button: it sits inside the tab's own button. */
export function PreviewTabClose({
	title,
	onClose,
}: {
	title: string;
	onClose: () => void;
}) {
	return (
		<Box
			component="span"
			role="button"
			aria-label={`Close ${title}`}
			onClick={(e) => {
				e.stopPropagation();
				onClose();
			}}
			sx={{
				flexShrink: 0,
				display: "inline-flex",
				borderRadius: 1,
				color: "text.secondary",
				"&:hover": { color: "text.primary", bgcolor: "action.hover" },
			}}
		>
			<CloseIcon fontSize="inherit" />
		</Box>
	);
}
