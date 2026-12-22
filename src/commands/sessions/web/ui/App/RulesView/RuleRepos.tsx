import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { raisedBgcolor } from "../../designSystem/raisedBgcolor";
import { repoLabel } from "../repoLabel";

export function RuleRepos({ repos }: { repos: string[] }) {
	return (
		<Box
			sx={{
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				gap: 0.75,
				pt: 1,
			}}
		>
			<Typography variant="caption" color="text.secondary">
				Applies to
			</Typography>
			{repos.map((repo) => (
				<Typography
					key={repo}
					component="span"
					variant="caption"
					title={repo}
					sx={{
						display: "inline-flex",
						alignItems: "center",
						minHeight: (t) => t.tokens.density.chip.height,
						px: 1,
						borderRadius: 1,
						border: 1,
						borderColor: "divider",
						bgcolor: raisedBgcolor,
						fontFamily: "fontFamilyMono",
						overflowWrap: "anywhere",
					}}
				>
					{repoLabel(repo)}
				</Typography>
			))}
		</Box>
	);
}
