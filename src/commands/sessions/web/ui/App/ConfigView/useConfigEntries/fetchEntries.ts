import type { ConfigEntry } from "../../../../../../config/readConfigEntries";
import { fetchCwdJson } from "../../../fetchCwdJson";

export function fetchEntries(
	cwd: string,
	node?: string,
): Promise<ConfigEntry[]> {
	return fetchCwdJson("/api/config", cwd, node);
}
