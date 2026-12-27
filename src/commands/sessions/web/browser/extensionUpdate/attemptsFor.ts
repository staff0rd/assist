import { isNewerBuild } from "../../../../extension/isNewerBuild";
import type { UpdateAttempt, UpdateDeps } from "./types";

/** The last try at updating the configured agent profile. */
export function attemptsFor({
	attempts,
	profile,
}: Pick<UpdateDeps, "attempts" | "profile">) {
	const last = (): UpdateAttempt | undefined => {
		const attempt = attempts.get();
		return attempt?.profile === profile() ? attempt : undefined;
	};
	const failed = () => (last()?.state === "failed" ? last() : undefined);
	return {
		at: (version: string) => (last()?.version === version ? last() : undefined),
		failed,
		/** Forgets a failure once that build, or a newer one, got there another way. */
		settle(connected: string): void {
			const failure = failed();
			if (failure && !isNewerBuild(failure.version, connected))
				attempts.set({ ...failure, state: "done", reason: undefined });
		},
	};
}
