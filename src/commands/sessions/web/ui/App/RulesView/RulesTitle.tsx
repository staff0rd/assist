import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { raisedBgcolor } from "../../designSystem/raisedBgcolor";
import { repoLabel } from "../repoLabel";

const repoSx = {
	fontFamily: "fontFamilyMono",
	fontSize: "caption.fontSize",
	bgcolor: raisedBgcolor,
	borderRadius: 1,
	px: 1,
	py: 0.25,
};

export function RulesTitle({ cwd }: { cwd: string }) {
	return (
		<Box>
			<Typography variant="h6">Rules</Typography>
			<Typography variant="body2" color="text.secondary">
				Every rule your sessions follow in{" "}
				<Box component="span" sx={repoSx}>
					{repoLabel(cwd)}
				</Box>
			</Typography>
		</Box>
	);
}
