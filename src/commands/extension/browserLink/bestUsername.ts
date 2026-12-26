const TEXT_TYPES = ["text", "email", "tel"];
const USERNAME_HINT = /user|e-?mail|login|account|sign.?in|identifier/i;
const NOT_USERNAME =
	/search|otp|one.?time|code|captcha|coupon|promo|voucher|post.?code|zip/i;

function usernameScore(input: HTMLInputElement): number {
	const autocomplete = (input.getAttribute("autocomplete") ?? "").toLowerCase();
	const hints = ["name", "id", "placeholder", "aria-label"]
		.map((name) => input.getAttribute(name) ?? "")
		.join(" ");
	if (autocomplete.includes("one-time-code") || NOT_USERNAME.test(hints))
		return -1;
	if (/\b(username|email)\b/.test(autocomplete)) return 3;
	if (input.type === "email") return 2;
	return USERNAME_HINT.test(hints) ? 1 : 0;
}

function precedes(input: HTMLInputElement, password: HTMLInputElement) {
	return (
		input.form === password.form &&
		(input.compareDocumentPosition(password) &
			Node.DOCUMENT_POSITION_FOLLOWING) !==
			0
	);
}

/** The username/email input among `inputs`: with a password field, the best-hinted text input before it in its form, else the best-hinted one. */
export function bestUsername(
	inputs: HTMLInputElement[],
	password: HTMLInputElement | undefined,
): HTMLInputElement | undefined {
	const candidates = inputs.filter(
		(input) =>
			TEXT_TYPES.includes(input.type) &&
			(!password || precedes(input, password)),
	);
	// why: with a password field, the plain text input just before it is the username even without hints
	const floor = password ? 0 : 1;
	let best: HTMLInputElement | undefined;
	let bestScore = floor - 1;
	for (const input of candidates) {
		const score = usernameScore(input);
		const later = password !== undefined && score === bestScore;
		if (score >= floor && (score > bestScore || later)) {
			best = input;
			bestScore = score;
		}
	}
	return best;
}
