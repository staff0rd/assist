import type { HarnessKind } from "../../../../../../../../../../shared/harnesses";
import { sessionTextSize } from "../../../../../sessionTextSize";
import { contextColor } from "../../../../../statusColors";

export function contextPercentSx(usedPct: number, harness?: HarnessKind) {
	return {
		color: contextColor(usedPct, harness),
		opacity: 0.6,
		fontSize: sessionTextSize("0.8rem"),
	};
}
