import Box from "@mui/material/Box";
import type { HarnessKind } from "../../../../../../../../shared/harnesses";
import { harnessFallbackText } from "../../../../harnessFallbackText";
import { InlineMarkdown } from "../../../SessionContent/PrPreviewSlideInPane/InlineMarkdown";
import { unavailableSentences } from "./HarnessNotice/unavailableSentences";
import type { MissingHarness } from "./NewSessionDialog/useSessionHarness";
import { NewSessionNotice } from "./NewSessionNotice";

const whySx = {
	mt: 0.25,
	"& summary": {
		width: "max-content",
		py: 0.5,
		cursor: "pointer",
		color: "primary.main",
	},
	"& p": { mt: 0.25, mb: 0, color: "text.secondary" },
	"& p code": {
		fontSize: 12,
		bgcolor: "transparent",
		px: 0,
		color: "text.primary",
	},
} as const;

export function HarnessNotice({
	missing,
	selected,
	node = "this node",
}: {
	missing: MissingHarness | undefined;
	selected: HarnessKind;
	node: string | undefined;
}) {
	if (!missing) return null;
	return (
		<NewSessionNotice tone="warning">
			{harnessFallbackText(missing.harness, node, selected)}
			{missing.reasons.length > 0 && (
				<Box component="details" open sx={whySx}>
					<summary>Why</summary>
					{missing.reasons.map((reason) => (
						<p key={reason.capability}>
							<InlineMarkdown text={unavailableSentences(reason)} />
						</p>
					))}
				</Box>
			)}
		</NewSessionNotice>
	);
}
