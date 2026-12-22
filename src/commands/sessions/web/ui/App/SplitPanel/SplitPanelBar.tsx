import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { DiffModeToggle } from "../DiffModeToggle";
import { useSplitPanelContext } from "./useSplitPanelContext";

const barSx = {
	flexShrink: 0,
	display: "flex",
	alignItems: "center",
	gap: 0.5,
	py: 1,
	pr: 1,
	pl: 2,
	borderBottom: 1,
	borderColor: "divider",
	bgcolor: "background.paper",
} as const;

type Props = {
	title: string;
	subtitle: ReactNode;
	subject: string;
	onClose: () => void;
};

export function SplitPanelBar({ title, subtitle, subject, onClose }: Props) {
	const { mode, stacked, onToggleMode } = useSplitPanelContext();
	return (
		<Box component="header" sx={barSx}>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				<Typography variant="subtitle1" component="h1" noWrap>
					{title}
				</Typography>
				<Typography variant="caption" color="text.secondary" component="p">
					{subtitle}
				</Typography>
			</Box>
			{onToggleMode && (
				<DiffModeToggle
					mode={mode}
					onToggleMode={onToggleMode}
					subject={subject}
					placement={stacked ? "above" : "beside"}
				/>
			)}
			<IconButton
				size="small"
				onClick={onClose}
				title={`Close ${subject}`}
				aria-label={`Close ${subject}`}
				sx={{ color: "text.secondary", "&:hover": { color: "text.primary" } }}
			>
				<CloseIcon sx={{ fontSize: 16 }} />
			</IconButton>
		</Box>
	);
}
