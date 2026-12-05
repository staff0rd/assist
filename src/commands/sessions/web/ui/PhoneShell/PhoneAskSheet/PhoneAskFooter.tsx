import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useTheme } from "@mui/material/styles";
import { PhoneSheetGrab } from "../PhoneSheetGrab";
import type { AskFooter } from "./AskFooter";
import {
	captionSx,
	chevronSx,
	footerRowSx,
	textSx,
	titleSx,
} from "./footerRowSx";
import { askFooterSx } from "./askSheetSx";
import { tugPillSx } from "./tugPillSx";
import { tugCaption } from "./tugCaption";

export function PhoneAskFooter({
	footer,
	collapsed,
	pull,
	onExpand,
}: {
	footer: AskFooter;
	collapsed: boolean;
	pull: number;
	onExpand: () => void;
}) {
	const { threshold } = useTheme().tokens.motion.tug;
	const caption = tugCaption(pull, threshold) ?? footer.caption;
	return (
		<ButtonBase
			sx={askFooterSx(collapsed)}
			inert={!collapsed}
			aria-label={`Expand ${footer.caption}: ${footer.title}`}
			onClick={onExpand}
		>
			<PhoneSheetGrab sx={tugPillSx(pull)} />
			<Box sx={footerRowSx}>
				<Box sx={textSx}>
					<Box sx={{ ...captionSx, color: footer.color }}>{caption}</Box>
					<Box sx={titleSx}>{footer.title}</Box>
				</Box>
				<Box sx={chevronSx} aria-hidden>
					<ExpandLessIcon />
				</Box>
			</Box>
		</ButtonBase>
	);
}
