import type { IncomingMessage, ServerResponse } from "node:http";
import { respondJson } from "../../../../../shared/web";
import { listOpAccounts } from "../../../../browser/signin/listOpAccounts";
import type { OnePasswordOffer } from "../../../shared/onePasswordPaths";
import { isOnThisComputer } from "./isOnThisComputer";
import { onePasswordCli } from "./onePasswordCli";

const TIMEOUT_MS = 10_000;

const NO_ACCOUNT =
	'the 1Password CLI has no account; in 1Password, turn on Settings > Developer > "Integrate with 1Password CLI"';

async function currentOffer(): Promise<OnePasswordOffer> {
	try {
		const op = onePasswordCli(TIMEOUT_MS);
		if (process.env.OP_SERVICE_ACCOUNT_TOKEN) return { usable: true };
		// why: unlike other commands, this one does not ask the user to unlock 1Password
		const accounts = await listOpAccounts(op);
		return accounts.length > 0
			? { usable: true }
			: { usable: false, problem: NO_ACCOUNT };
	} catch (error) {
		return { usable: false, problem: (error as Error).message };
	}
}

/** Tells the pane whether it can fill a sign-in from 1Password, without unlocking it. */
export async function offerOnePassword(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const here = await isOnThisComputer(req);
	const offer: OnePasswordOffer = here
		? await currentOffer()
		: { usable: false };
	respondJson(res, 200, offer);
}
