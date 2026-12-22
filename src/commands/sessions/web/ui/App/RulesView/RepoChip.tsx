import Box from "@mui/material/Box";
import { raisedBgcolor } from "../../designSystem/raisedBgcolor";
import { repoLabel } from "../repoLabel";

const repoSx = {
	fontFamily: "fontFamilyMono",
	bgcolor: raisedBgcolor,
	borderRadius: 1,
	px: 1,
	py: 0.25,
};

export function RepoChip({ cwd }: { cwd: string }) {
	return (
		<Box component="span" sx={repoSx}>
			{repoLabel(cwd)}
		</Box>
	);
}
