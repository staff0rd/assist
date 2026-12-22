import { extensionStorage } from "../sendToAssist/extensionStorage";
import { RUN_ALLOWANCES_KEY, type RunAllowance } from "./types";

export async function storedRunAllowances(): Promise<RunAllowance[]> {
	const stored = (
		await extensionStorage()
			?.get(RUN_ALLOWANCES_KEY)
			.catch(() => undefined)
	)?.[RUN_ALLOWANCES_KEY];
	if (!stored || typeof stored !== "object") return [];
	return Object.entries(stored)
		.filter(([, endsAt]) => typeof endsAt === "number" && endsAt > Date.now())
		.map(([host, endsAt]) => ({ host, endsAt }));
}
