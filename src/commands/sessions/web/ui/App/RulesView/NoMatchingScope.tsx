import Typography from "@mui/material/Typography";

export function NoMatchingScope() {
	return (
		<Typography
			variant="body2"
			color="text.secondary"
			align="center"
			sx={{ px: 1, py: 2 }}
		>
			No scope has a matching rule.
		</Typography>
	);
}
