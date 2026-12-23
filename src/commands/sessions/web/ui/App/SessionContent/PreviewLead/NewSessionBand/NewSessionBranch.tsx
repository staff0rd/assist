import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { NewSessionDetails } from "../../../../../../shared/newSessionDetailsSchema";

const codeSx = {
	fontFamily: "fontFamilyMono",
	color: "text.primary",
	overflowWrap: "anywhere",
} as const;

export function NewSessionBranch({
	branch: { name, start, ref, node },
}: {
	branch: NonNullable<NewSessionDetails["branch"]>;
}) {
	const isDefault = start === "default";
	return (
		<>
			<Typography variant="body2" color="text.secondary">
				{isDefault ? "On a new branch off " : "On branch "}
				<Box component="code" sx={codeSx}>
					{isDefault ? (ref ?? name) : name}
				</Box>
				{isDefault && ", the default branch"}
				{node && ` on ${node}`}
			</Typography>
			{start === "held" && (
				<Typography variant="body2" color="warning.main" sx={{ mt: 0.5 }}>
					Starts in the branch's existing worktree, which another session may be
					using
				</Typography>
			)}
		</>
	);
}
