import CloseIcon from "@mui/icons-material/Close";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import type { ReactNode } from "react";
import { DiscardPrompt } from "../App/SessionContent/PrPreviewHeader/DiscardPrompt";
import { usePreviewClosePrompt } from "../App/SessionContent/usePreviewClosePrompt";

const headSx = {
	position: "sticky",
	top: 0,
	zIndex: 1,
	flex: "none",
	mx: -2,
	mt: -1.25,
	bgcolor: "background.paper",
} as const;

const rowSx = {
	display: "flex",
	alignItems: "center",
	gap: 1,
	pl: 2,
	pr: 0.5,
} as const;

export type PhoneCardHeadProps = {
	requestId: string;
	disabled?: boolean;
	onClose: () => void;
	children?: ReactNode;
};

export function PhoneCardHead({
	requestId,
	disabled = false,
	onClose,
	children,
}: PhoneCardHeadProps) {
	const { requestClose, prompt } = usePreviewClosePrompt(requestId, onClose);
	return (
		<Box sx={headSx}>
			<Box sx={rowSx}>
				<Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
				<IconButton
					aria-label="Close without deciding"
					disabled={disabled}
					onClick={requestClose}
				>
					<CloseIcon />
				</IconButton>
			</Box>
			{prompt && <DiscardPrompt {...prompt} />}
		</Box>
	);
}
