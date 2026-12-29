import type { browserApi } from "./browserApi";
import { signinInPage } from "./signinInPage";
import type { SigninPage, SigninTarget, SigninValues } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const FILL_TIMEOUT_MS = 15_000;
const SEND_TIMEOUT_MS = 5_000;

const pause = (ms: number) =>
	new Promise<undefined>((resolve) => setTimeout(resolve, ms));

/** Fills the page's sign-in form and submits it, and returns the page with the fields it filled. */
export async function fillAndSend(
	api: Api,
	target: SigninTarget,
	{ origin, fields }: SigninPage,
	values: SigninValues,
): Promise<SigninPage> {
	const filled = await withinMs(
		signinInPage(api, target, { step: "fill", ...values, origin, fields }),
		FILL_TIMEOUT_MS,
	);
	if (!filled)
		throw new Error(
			"the page went away while it was being filled, so it was not sent",
		);
	// why: the page it was sent to can leave before answering, which Firefox does not always report
	await Promise.race([
		signinInPage(api, target, { step: "send" }),
		pause(SEND_TIMEOUT_MS),
	]);
	return filled;
}
