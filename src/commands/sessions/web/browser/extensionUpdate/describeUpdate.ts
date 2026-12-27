import type { LeftRunning, UpdateAttempt } from "./types";

const BY_HAND =
	"restart that Firefox, or click Install in its assist options, to install it";

/** What `assist browser status` says about a packed build that the agent profile does not have yet. */
export function describeUpdate({
	packed,
	attempt,
	leftRunning,
	blocker,
}: {
	packed: string;
	/** The try already made at this build. */
	attempt: UpdateAttempt | undefined;
	leftRunning: LeftRunning | undefined;
	blocker: string | undefined;
}): string {
	if (attempt)
		return `installing v${packed} failed and is not tried again: ${attempt.reason ?? "an older version connected after it"}. To try by hand, ${BY_HAND}`;
	if (leftRunning)
		return `v${packed} is packed, but Firefox was left running because ${
			leftRunning === "unquittable"
				? "a Firefox older than 163 can't be quit normally by assist on Linux"
				: "the agent profile's own process can't be identified on this computer"
		}; ${BY_HAND}`;
	return `v${packed} is packed, and the agent profile's Firefox restarts by itself to install it ${blocker ? `once ${blocker}` : "within a few seconds"}`;
}
