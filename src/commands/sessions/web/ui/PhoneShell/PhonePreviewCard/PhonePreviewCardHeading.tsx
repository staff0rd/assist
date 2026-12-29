import Box from "@mui/material/Box";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { NewSessionBand } from "../../App/SessionContent/PreviewLead/NewSessionBand";
import type { BranchCheck } from "../../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/usePrPane/useNewSessionSettings/useBranchCheck";
import { PhoneCardHead } from "../PhoneCardHead";
import { previewKindColor } from "./previewKindColor";
import { previewKindLabel } from "./previewKindLabel";
import { previewSummary } from "./previewSummary";

const kindSx = {
	fontSize: 12,
	fontWeight: 600,
	letterSpacing: ".04em",
	textTransform: "uppercase",
} as const;

const titleSx = { fontSize: 18, fontWeight: 600, lineHeight: 1.3 } as const;

const summarySx = {
	fontSize: 14,
	lineHeight: 1.5,
	color: "text.secondary",
	display: "-webkit-box",
	WebkitLineClamp: 4,
	WebkitBoxOrient: "vertical",
	overflow: "hidden",
} as const;

export function PhonePreviewCardHeading({
	preview,
	branchCheck,
	closing,
	onClose,
}: {
	preview: PrPreview;
	branchCheck: BranchCheck | undefined;
	closing: boolean;
	onClose: () => void;
}) {
	const summary = previewSummary(preview.body);
	return (
		<>
			<PhoneCardHead
				requestId={preview.requestId}
				disabled={closing}
				onClose={onClose}
			>
				<Box sx={{ ...kindSx, color: previewKindColor(preview) }}>
					{previewKindLabel(preview)}
				</Box>
			</PhoneCardHead>
			<Box sx={titleSx}>{preview.title}</Box>
			{preview.newSession && (
				<NewSessionBand
					newSession={preview.newSession}
					branchCheck={branchCheck}
					card
				/>
			)}
			{summary && <Box sx={summarySx}>{summary}</Box>}
		</>
	);
}
