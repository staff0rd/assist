import { loadConfig } from "../../shared/loadConfig";

export function readRoamToken(): string | undefined {
	try {
		return loadConfig().roam?.token?.trim() || undefined;
	} catch {
		return undefined;
	}
}
