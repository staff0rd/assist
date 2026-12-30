import type { HarnessCapabilities } from "./parseHarnessCapabilities";
import { useHarnessAnswer } from "./useHarnessAnswer";

export function useHarnessCapabilities(node?: string): HarnessCapabilities {
	return useHarnessAnswer(node).capabilities;
}
