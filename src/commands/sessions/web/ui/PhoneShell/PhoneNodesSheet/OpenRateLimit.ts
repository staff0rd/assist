import type { HarnessKind } from "../../../../../../shared/harnesses";
import type { RateLimitWindow } from "../../../../../../shared/usageWindowKey";

export type OpenRateLimit = (
	harness: HarnessKind,
	window: RateLimitWindow,
) => void;
