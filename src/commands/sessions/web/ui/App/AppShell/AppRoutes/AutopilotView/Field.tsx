import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export function Field({ label, value }: { label: string; value: ReactNode }) {
	return (
		<Box>
			<Typography component="dt" variant="caption" color="text.secondary">
				{label}
			</Typography>
			<Typography component="dd" variant="body2" sx={{ m: 0 }}>
				{value}
			</Typography>
		</Box>
	);
}
