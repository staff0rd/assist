import type {
	BrowserReply,
	PromptAnswer,
	SigninFormResult,
	SigninPage,
} from "./types";

type WithoutHost<T> = T extends unknown ? Omit<T, "host"> : never;

/** The one reply that a sign-in request ends with. `page` is where it stands, and `onOver` runs once it has ended. */
export function createSigninReply(page: () => SigninPage, onOver: () => void) {
	let settle: (reply: BrowserReply<"signin-form">) => void = () => undefined;
	const settled = new Promise<BrowserReply<"signin-form">>((resolve) => {
		settle = resolve;
	});
	let over = false;

	function finish(reply: BrowserReply<"signin-form">): void {
		if (over) return;
		over = true;
		settle(reply);
		onOver();
	}
	const fail = (error: string) =>
		finish({ ok: false, tabUrl: page().origin, error });
	// why: the full URL after a sign-in can carry what was typed
	const end = (result: WithoutHost<SigninFormResult>) =>
		finish({
			ok: true,
			result: { tabUrl: page().origin, host: page().host, ...result },
		});

	return {
		settled,
		isOver: () => over,
		fail,
		end,
		/** Ends it without signing in. */
		take(answer: PromptAnswer): void {
			if (answer === "deny") return end({ outcome: "declined" });
			fail(
				`the user closed the request to sign in to ${page().host} without deciding; do not assume an answer, and do not ask again unless the user wants you to`,
			);
		},
	};
}
