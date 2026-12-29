import type { browserApi } from "./browserApi";
import type { createSigninSteps } from "./createSigninSteps";
import { requireStillOn } from "./requireStillOn";
import { signinInPage } from "./signinInPage";
import type { SigninField, SigninPage, SigninTarget } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Steps = ReturnType<typeof createSigninSteps>;

export type AskAgain = (
	now: SigninPage,
	fields: SigninField[],
	problem?: string,
) => void;

const sentence = (text: string): string =>
	`${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

const sameFields = (a: SigninPage, b: SigninPage): boolean =>
	a.fields.join(" ") === b.fields.join(" ");

/** After a failure, asks for what the page shows now; false when it shows nothing to fill, or nothing was sent and the form still fits it. */
export async function askForPageNow(
	api: Api,
	target: SigninTarget,
	steps: Steps,
	ask: AskAgain,
	{ error, wasSent }: { error: Error; wasSent: boolean },
): Promise<boolean> {
	const now = await requireStillOn(api, target, steps.page())
		.then(() => signinInPage(api, target, { step: "look" }))
		.catch(() => undefined);
	if (!now?.fields.length) return false;
	if (!wasSent && sameFields(now, steps.page())) return false;
	steps.forget(now.fields);
	ask(now, now.fields, sentence(error.message));
	return true;
}
