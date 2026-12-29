import type { browserApi } from "./browserApi";
import { signinInPage } from "./signinInPage";
import type { SigninField, SigninPage, SigninValues } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const FILL_TIMEOUT_MS = 15_000;
const SEND_TIMEOUT_MS = 5_000;

const pause = (ms: number) =>
	new Promise<undefined>((resolve) => setTimeout(resolve, ms));

/** Fills the page's sign-in form and submits it, and returns the fields it filled. */
export async function fillAndSend(
	api: Api,
	tabId: number,
	{ origin }: SigninPage,
	values: SigninValues,
): Promise<SigninField[]> {
	const filled = await withinMs(
		signinInPage(api, tabId, { step: "fill", origin, ...values }),
		FILL_TIMEOUT_MS,
	);
	if (!filled)
		throw new Error(
			"the page went away while it was being filled, so it was not sent",
		);
	// why: the page it was sent to can leave before answering, which Firefox does not always report
	await Promise.race([
		signinInPage(api, tabId, { step: "send" }),
		pause(SEND_TIMEOUT_MS),
	]);
	return filled.fields;
}
