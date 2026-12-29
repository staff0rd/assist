import type { browserApi } from "./browserApi";
import { submitSignin } from "./submitSignin";
import type {
	BrowserReply,
	PromptAnswer,
	SigninOutcome,
	SigninPage,
	SigninValues,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Takes the user's answer to a sign-in: its details, a refusal or a close. A failed attempt leaves it open. */
export function createSigninPrompt(api: Api, tabId: number, page: SigninPage) {
	const { host, origin } = page;
	let settle: (reply: BrowserReply<"signin-form">) => void = () => undefined;
	const settled = new Promise<BrowserReply<"signin-form">>((resolve) => {
		settle = resolve;
	});
	let sending = false;

	const fail = (error: string) => settle({ ok: false, tabUrl: origin, error });
	// why: the full URL after a sign-in can carry what was typed
	const end = (outcome: SigninOutcome) =>
		settle({ ok: true, result: { tabUrl: origin, host, ...outcome } });

	function requireIdle(): void {
		if (sending) throw new Error("the sign-in details are already being sent");
	}

	return {
		settled,
		fail,
		async answer(given: PromptAnswer): Promise<void> {
			requireIdle();
			if (given === "deny") return end({ outcome: "declined" });
			if (given !== "close")
				throw new Error("a sign-in needs its details, not an approval");
			fail(
				`the user closed the request to sign in to ${host} without deciding; do not assume an answer, and do not ask again unless the user wants you to`,
			);
		},
		async submit(values: SigninValues): Promise<void> {
			requireIdle();
			sending = true;
			try {
				end(await submitSignin(api, tabId, page, values));
			} finally {
				sending = false;
			}
		},
	};
}
