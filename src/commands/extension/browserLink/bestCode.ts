import { inputHints } from "./inputHints";

const CODE_TYPES = ["text", "tel", "number"];
const CODE_HINT =
	/otp|one.?time|totp|2fa|mfa|two.?factor|verification|authenticat|security.?code|passcode|\bcode\b/i;
const NOT_CODE = /post.?code|zip|promo|coupon|voucher|discount|gift|captcha/i;

function isMarkedCode(input: HTMLInputElement): boolean {
	return (input.getAttribute("autocomplete") ?? "")
		.toLowerCase()
		.includes("one-time-code");
}

/** The one-time code input among `inputs`: one marked `autocomplete="one-time-code"` (even a masked one), else a text input hinted as a verification code. */
export function bestCode(
	inputs: HTMLInputElement[],
): HTMLInputElement | undefined {
	const candidates = inputs.filter((input) => CODE_TYPES.includes(input.type));
	return (
		inputs.find(isMarkedCode) ??
		candidates.find(
			(input) =>
				CODE_HINT.test(inputHints(input)) && !NOT_CODE.test(inputHints(input)),
		)
	);
}
