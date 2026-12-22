import { extensionStorage } from "../sendToAssist/extensionStorage";
import { storedRunAllowances } from "./storedRunAllowances";
import { RUN_ALLOWANCES_KEY } from "./types";

export async function endRunAllowance(host: string): Promise<void> {
	const others = (await storedRunAllowances()).filter(
		(allowance) => allowance.host !== host,
	);
	await extensionStorage()?.set({
		[RUN_ALLOWANCES_KEY]: Object.fromEntries(
			others.map((allowance) => [allowance.host, allowance.endsAt]),
		),
	});
}
