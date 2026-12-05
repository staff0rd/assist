import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { touchTarget } from "../../designSystem/touchTarget";
import { PhoneSheetGrab } from "../PhoneSheetGrab";
import type { AskFooter } from "./AskFooter";
import { askFooterSx } from "./askSheetSx";

const rowSx = {
	display: "flex",
	alignItems: "center",
	gap: 1,
	minHeight: touchTarget,
} as const;

const textSx = {
	flex: 1,
	minWidth: 0,
	display: "flex",
	flexDirection: "column",
	gap: 0.25,
} as const;

const captionSx = {
	fontSize: 12,
	fontWeight: 600,
	letterSpacing: ".04em",
	textTransform: "uppercase",
} as const;

const titleSx = {
	fontSize: 16,
	fontWeight: 600,
	whiteSpace: "nowrap",
	overflow: "hidden",
	textOverflow: "ellipsis",
} as const;

const chevronSx = {
	width: touchTarget,
	height: touchTarget,
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	color: "text.secondary",
} as const;

export function PhoneAskFooter({
	footer,
	collapsed,
	onExpand,
}: {
	footer: AskFooter;
	collapsed: boolean;
	onExpand: () => void;
}) {
	return (
		<ButtonBase
			sx={askFooterSx(collapsed)}
			inert={!collapsed}
			aria-label={`Expand ${footer.caption}: ${footer.title}`}
			onClick={onExpand}
		>
			<PhoneSheetGrab />
			<Box sx={rowSx}>
				<Box sx={textSx}>
					<Box sx={{ ...captionSx, color: footer.color }}>{footer.caption}</Box>
					<Box sx={titleSx}>{footer.title}</Box>
				</Box>
				<Box sx={chevronSx} aria-hidden>
					<ExpandLessIcon />
				</Box>
			</Box>
		</ButtonBase>
	);
}
