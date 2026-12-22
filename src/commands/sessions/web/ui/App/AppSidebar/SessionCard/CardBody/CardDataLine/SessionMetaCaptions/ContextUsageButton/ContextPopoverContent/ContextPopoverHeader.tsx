import RefreshIcon from "@mui/icons-material/Refresh";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";

export function ContextPopoverHeader({
	loading,
	onRefresh,
}: {
	loading: boolean;
	onRefresh: () => void;
}) {
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
			<Typography
				component="h2"
				variant="subtitle1"
				sx={{ flex: 1, fontWeight: 600 }}
			>
				Context
			</Typography>
			<IconButton
				size="small"
				aria-label="Refresh"
				title="Refresh"
				disabled={loading}
				onClick={onRefresh}
			>
				<RefreshIcon fontSize="inherit" />
			</IconButton>
		</Box>
	);
}
