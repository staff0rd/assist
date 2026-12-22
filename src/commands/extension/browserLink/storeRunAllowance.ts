import { extensionStorage } from "../sendToAssist/extensionStorage";
import { storedRunAllowances } from "./storedRunAllowances";
import { RUN_ALLOWANCE_MS, RUN_ALLOWANCES_KEY } from "./types";

export async function storeRunAllowance(host: string): Promise<void> {
	const endsAt = Date.now() + RUN_ALLOWANCE_MS;
	const others = (await storedRunAllowances()).map(
		(allowance) => [allowance.host, allowance.endsAt] as const,
	);
	await extensionStorage()
		?.set({
			[RUN_ALLOWANCES_KEY]: Object.fromEntries([...others, [host, endsAt]]),
		})
		.catch(() => undefined);
}
