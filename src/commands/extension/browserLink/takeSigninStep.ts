import { clearSigninPage } from "./clearSigninPage";
import { filledInputs } from "./filledInputs";
import { fillSigninPage } from "./fillSigninPage";
import { lookAtSignin } from "./lookAtSignin";
import { submitSigninForm } from "./submitSigninForm";
import type { SigninPage, SigninStepRequest } from "./types";

async function send(): Promise<void> {
	const last = (["code", "password", "username"] as const)
		.map((name) => filledInputs.get(name))
		.find((input) => input?.isConnected);
	if (!last)
		throw new Error("the page replaced its sign-in form, so it was not sent");
	await submitSigninForm(last);
}

/** Takes one step of a sign-in in this page. Errors never include the values. */
export async function takeSigninStep(
	request: SigninStepRequest,
): Promise<SigninPage> {
	if (request.step === "fill") return fillSigninPage(request);
	if (request.step === "send") await send();
	if (request.step === "clear") clearSigninPage(request.fields);
	return lookAtSignin();
}
