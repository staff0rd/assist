import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import type { Theme } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";

const LABEL = "Too verbose: say it again, shorter";

const buttonSx = (theme: Theme) => {
	const { smallSide, smallTarget } = theme.tokens.density.iconButton;
	return {
		ml: "auto",
		width: smallTarget,
		height: smallTarget,
		my: `${(smallSide - smallTarget) / 2}px`,
	};
};

export function TooVerboseButton({ onClick }: { onClick: () => void }) {
	return (
		<Tooltip title={LABEL}>
			<IconButton
				size="small"
				data-preview-skip
				aria-label={LABEL}
				onClick={onClick}
				sx={buttonSx}
			>
				<Box
					component="span"
					aria-hidden
					sx={(theme) => ({
						fontSize: theme.tokens.density.iconButton.smallIcon,
						lineHeight: 1,
					})}
				>
					🙄
				</Box>
			</IconButton>
		</Tooltip>
	);
}
