import type { ScanBadgeOptions } from "./createScanBadge";
import { sharedScanBadge } from "./sharedScanBadge";

export function showScanBadge(options: ScanBadgeOptions = {}): () => void {
	return sharedScanBadge().begin(options);
}
