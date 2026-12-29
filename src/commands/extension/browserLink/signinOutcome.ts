import type { browserApi } from "./browserApi";
import { signinInPage } from "./signinInPage";
import { signinTiming } from "./signinTiming";
import { signinVerdict } from "./signinVerdict";
import { signinWhereabouts } from "./signinWhereabouts";
import type { SigninOutcome, SigninPage, SigninTarget } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type SentForm = Parameters<typeof signinVerdict>[0];

type Verdict = ReturnType<typeof signinVerdict>;

const LOOK_TIMEOUT_MS = 3_000;
// why: a page can show no form for a moment, between the login and what follows it
const STEADY_LOOKS = 3;

const UNCLEAR: Verdict = { outcome: { outcome: "unclear" }, settled: false };

const pause = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

/** What the page around it says, once the embedded page that was sent has gone. */
const withoutFrame = (form: SentForm, around: SigninPage): Verdict =>
	around.fields.some((name) => name !== "username")
		? UNCLEAR
		: signinVerdict(form, { ...around, fields: [] });

async function lookAt(
	api: Api,
	target: SigninTarget,
	form: SentForm,
): Promise<Verdict> {
	const where = await signinWhereabouts(api, target);
	if (where.at === "moved")
		return { outcome: { outcome: "moved", to: where.to }, settled: true };
	const gone = where.at === "gone";
	const looking = signinInPage(api, gone ? { tabId: target.tabId } : target, {
		step: "look",
	});
	const page = await withinMs(looking, LOOK_TIMEOUT_MS).catch(() => undefined);
	if (!page) return UNCLEAR;
	return gone ? withoutFrame(form, page) : signinVerdict(form, page);
}

/** Watches the page after the form was sent until it settles on what became of the sign-in. */
export async function signinOutcome(
	api: Api,
	target: SigninTarget,
	form: SentForm,
): Promise<SigninOutcome> {
	const deadline = Date.now() + signinTiming.decideWithinMs;
	let last = UNCLEAR;
	let looks = 0;
	while (Date.now() < deadline) {
		await pause(signinTiming.pollMs);
		const now = await lookAt(api, target, form);
		looks = JSON.stringify(now) === JSON.stringify(last) ? looks + 1 : 1;
		last = now;
		if (now.settled && looks >= STEADY_LOOKS) break;
	}
	return last.outcome;
}
