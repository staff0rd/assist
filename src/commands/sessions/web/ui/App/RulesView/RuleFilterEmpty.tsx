import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

export function RuleFilterEmpty({ filter }: { filter: string }) {
	return (
		<Paper variant="outlined" component="section" aria-live="polite">
			<Typography color="text.secondary" align="center" sx={{ px: 2, py: 4 }}>
				No rules match{" "}
				<Box component="b" sx={{ color: "text.primary" }}>
					{filter.trim()}
				</Box>
				. Try a shorter word or add{" "}
				<Box component="code" sx={{ fontFamily: "fontFamilyMono" }}>
					*
				</Box>
				.
			</Typography>
		</Paper>
	);
}
