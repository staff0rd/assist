import Box from "@mui/material/Box";
import type { LabelPart } from "../../../../../../../autopilot/usageLimitParts";
import { limitLevelChromeColor } from "../../AppToolbar/RateLimitsIndicator/limitLevelChromeColor";

export function LabelText({ parts }: { parts: LabelPart[] }) {
	return parts.map((part, i) =>
		part.level ? (
			<Box
				// biome-ignore lint/suspicious/noArrayIndexKey: parts are a fixed, ordered label
				key={i}
				component="span"
				sx={{ color: limitLevelChromeColor(part.level), fontWeight: 600 }}
			>
				{part.text}
			</Box>
		) : (
			part.text
		),
	);
}
