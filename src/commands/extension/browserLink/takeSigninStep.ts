import { clearSigninPage } from "./clearSigninPage";
import { fillSigninPage } from "./fillSigninPage";
import { lookAtSignin } from "./lookAtSignin";
import { signinFormState } from "./signinFormState";
import { startSignin } from "./startSignin";
import { submitSigninForm } from "./submitSigninForm";
import type { SigninPage, SigninStepRequest } from "./types";

async function send(): Promise<void> {
	const { sending, filled } = signinFormState;
	const last = (["code", "password", "username"] as const)
		.filter((name) => sending.includes(name))
		.map((name) => filled.get(name))
		.find((field) => field?.isConnected);
	if (!last)
		throw new Error("the page replaced its sign-in form, so it was not sent");
	await submitSigninForm(last);
}

/** Takes one step of a sign-in in this page. Errors never include the values. */
export async function takeSigninStep(
	request: SigninStepRequest,
): Promise<SigninPage> {
	if (request.step === "fill") return fillSigninPage(request);
	if (request.step === "start") startSignin(request);
	if (request.step === "send") await send();
	if (request.step === "clear") await clearSigninPage(request.fields);
	return lookAtSignin();
}
