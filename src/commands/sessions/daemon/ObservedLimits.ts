import {
	type ActiveWindow,
	activeWindows,
} from "../../../shared/activeWindows";
import { isPrimaryUsageAccount } from "../../../shared/harnessAdapters/isPrimaryUsageAccount";
import type { HarnessKind } from "../../../shared/harnesses";
import type { RateLimits } from "../../../shared/RateLimits";
import { type UsageLevels, usageLevels } from "../../../shared/usageLevels";
import { readObservedLimits } from "./readObservedLimits";
import { usageObservation } from "./usageObservation";
import { writeObservedLimits } from "./writeObservedLimits";

export class ObservedLimits {
	private readonly byAccount: Map<HarnessKind, RateLimits>;

	// why: with a path the readings survive a daemon restart, so autopilot's first tick still sees a yellow window
	constructor(private readonly path?: string) {
		this.byAccount = path ? readObservedLimits(path) : new Map();
	}

	observe(harness: HarnessKind | undefined, rateLimits: RateLimits) {
		const observation = usageObservation(harness, rateLimits);
		if (!observation) return observation;
		this.byAccount.set(observation.account, rateLimits);
		if (this.path) writeObservedLimits(this.path, this.byAccount);
		return observation;
	}

	windows(harness: HarnessKind | undefined): ActiveWindow[] {
		const observation = usageObservation(harness, {});
		if (!observation) return [];
		return activeWindows(this.byAccount.get(observation.account), harness);
	}

	levels(harness: HarnessKind | undefined): UsageLevels {
		const observation = usageObservation(harness, {});
		return usageLevels(
			observation ? this.byAccount.get(observation.account) : undefined,
		);
	}

	greetings(): object[] {
		return [...this.byAccount]
			.sort(
				([a], [b]) =>
					Number(isPrimaryUsageAccount(b)) - Number(isPrimaryUsageAccount(a)),
			)
			.flatMap(([account, rateLimits]) => {
				const observation = usageObservation(account, rateLimits);
				return observation ? [observation.message] : [];
			});
	}
}
