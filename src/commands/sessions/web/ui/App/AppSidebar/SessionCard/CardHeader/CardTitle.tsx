import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { sessionTitle } from "../../../../../../shared/sessionTitle";
import type { CardHeaderProps } from "../../../../types";
import { clampSx } from "../../../clampSx";
import { sessionTextSize } from "../../../sessionTextSize";
import { cardTitleClassName } from "../cardTitleClassName";
import { StatusRail } from "./StatusRail";

const titleGroupSx = {
	flex: 1,
	display: "flex",
	alignItems: "flex-start",
	columnGap: 1,
	minWidth: 0,
} as const;

const titleSx = {
	...clampSx(2),
	flex: 1,
	color: "text.primary",
	fontSize: sessionTextSize("0.845rem"),
	lineHeight: "20px",
	minWidth: 0,
	overflowWrap: "anywhere",
} as const;

export function CardTitle({
	session,
	loading,
}: Pick<CardHeaderProps, "session" | "loading">) {
	return (
		<Box sx={titleGroupSx}>
			<StatusRail session={session} loading={loading} />
			<Typography variant="body2" className={cardTitleClassName} sx={titleSx}>
				{sessionTitle(session)}
			</Typography>
		</Box>
	);
}
