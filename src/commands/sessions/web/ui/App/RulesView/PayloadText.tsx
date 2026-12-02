import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import { alpha, type Theme } from "@mui/material/styles";
import { Fragment } from "react";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { PayloadMarker } from "./PayloadMarker";
import { payloadSectionAnchor } from "./payloadSectionRows";
import { type PayloadSegment, payloadSegments } from "./payloadSegments";

const zoneSx = (zone: PayloadSegment["zone"]) => (t: Theme) => ({
	color: zone === "preview" ? "text.primary" : "text.secondary",
	bgcolor: zone === "overflow" ? alpha(t.palette.error.main, 0.09) : undefined,
	scrollMarginTop: t.spacing(2),
});

const anchorFor = ({ sectionIndex }: PayloadSegment) =>
	sectionIndex === undefined ? undefined : payloadSectionAnchor(sectionIndex);

export function PayloadText({ payload }: { payload: AdvicePayload }) {
	return (
		<Paper
			variant="outlined"
			component="article"
			aria-label="Composed payload"
			sx={{
				flex: "999 1 560px",
				minWidth: 0,
				px: 2.5,
				py: 2,
				fontFamily: "fontFamilyMono",
				fontSize: "caption.fontSize",
				lineHeight: 1.6,
				whiteSpace: "pre-wrap",
				wordBreak: "break-word",
			}}
		>
			{payloadSegments(payload).map((segment, index) => (
				<Fragment key={index}>
					{segment.marker && (
						<PayloadMarker kind={segment.marker} limit={payload.limit} />
					)}
					<Box
						component="span"
						id={anchorFor(segment)}
						sx={zoneSx(segment.zone)}
					>
						{segment.text}
					</Box>
				</Fragment>
			))}
		</Paper>
	);
}
