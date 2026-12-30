import { harnessLabel } from "../../../../shared/harnessAdapters/harnessLabel";
import type { HarnessKind } from "../../../../shared/harnesses";

export function harnessFallbackText(
	missing: HarnessKind,
	node: string,
	selected: HarnessKind,
): string {
	return `${harnessLabel(missing)} isn't available on ${node}. This session will use ${harnessLabel(selected)}.`;
}
