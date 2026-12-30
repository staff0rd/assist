import { apiFetch } from "./apiFetch";
import {
	type HarnessCapabilities,
	parseHarnessCapabilities,
} from "./parseHarnessCapabilities";
import { withNode } from "./withNode";

export async function fetchHarnessCapabilities(
	node?: string,
): Promise<HarnessCapabilities> {
	const res = await apiFetch(withNode("/api/harness", node));
	return parseHarnessCapabilities(await res.json());
}
