import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { ReactNode } from "react";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { BranchCheck } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useBranchCheck";
import { safeAreaInsets } from "../designSystem/safeAreaInsets";
import { touchTarget } from "../designSystem/touchTarget";
import { PhonePreviewCardHeading } from "./PhonePreviewCard/PhonePreviewCardHeading";
import { phoneCardSx } from "./phoneCardSx";

const reviewSx = {
	borderRadius: "12px",
	minHeight: touchTarget,
	fontWeight: 600,
} as const;

export function PhonePreviewCard({
	preview,
	branchCheck,
	keyboardOpen,
	reviewLabel,
	onReview,
	closing = false,
	onClose,
	actions,
}: {
	preview: PrPreview;
	branchCheck?: BranchCheck | undefined;
	keyboardOpen: boolean;
	reviewLabel: string;
	onReview: () => void;
	closing?: boolean;
	onClose: () => void;
	actions?: ReactNode;
}) {
	const pb = keyboardOpen ? 1.5 : `calc(${safeAreaInsets.bottom} + 12px)`;

	return (
		<Box sx={{ ...phoneCardSx, pb }} data-testid="phone-preview-card">
			<PhonePreviewCardHeading
				preview={preview}
				branchCheck={branchCheck}
				closing={closing}
				onClose={onClose}
			/>
			<Button variant="outlined" sx={reviewSx} onClick={onReview}>
				{reviewLabel}
			</Button>
			<Box sx={{ flex: 1 }} />
			{actions}
		</Box>
	);
}
