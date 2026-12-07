import type { HarnessKind } from "../../../../../../../../../shared/harnesses";
import type { NewSessionMode } from "../newSessionModes";
import { configuredModel } from "./configuredModel";
import { defaultModeError } from "./defaultModeError";
import { draftHarness } from "./draftHarness";
import type { LoadedDefaultMode } from "./useDefaultNewSessionMode";

export function draftModeFields(
	picked: { mode?: NewSessionMode; harness?: HarnessKind },
	defaultMode: LoadedDefaultMode,
) {
	const mode = picked.mode ?? defaultMode.mode;
	return {
		mode,
		harness: draftHarness(picked.harness, defaultMode, mode),
		configuredModel: configuredModel(defaultMode, mode),
		modePending: picked.mode === undefined && defaultMode.pending,
		modeError: defaultModeError(picked.mode, defaultMode),
		retryMode: defaultMode.retry,
	};
}
