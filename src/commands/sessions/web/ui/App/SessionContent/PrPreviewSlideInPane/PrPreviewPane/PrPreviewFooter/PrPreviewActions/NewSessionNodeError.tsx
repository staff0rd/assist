import Typography from "@mui/material/Typography";
import type { NewSessionNode } from "../../usePrPane/useNewSessionSettings/useNewSessionNode";

export function NewSessionNodeError({
	node,
}: {
	node: NewSessionNode | undefined;
}) {
	if (!node?.pin?.error) return null;
	return (
		<Typography
			role="alert"
			variant="body2"
			color="error"
			sx={{ flexBasis: "100%" }}
		>
			{node.pin.error}
		</Typography>
	);
}
