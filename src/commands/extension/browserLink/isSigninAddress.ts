const HOST = /^(login|signin|auth|sso|idp)\./i;

const STEP =
	/(^|[/_.-])(log[-_]?(in|on)|sign[-_]?in|sso|auth|authenticate|authorize|oauth2?|mfa|2fa|t?otp|two[-_]?(factor|step)|verify|verified|verification|challenge|checkpoint|captcha|passkeys?)([/_.-]|$)/i;

/** Whether an address reads like a step of a sign-in rather than a page behind one. */
export const isSigninAddress = ({
	hostname,
	pathname,
	hash,
}: Pick<Location, "hostname" | "pathname" | "hash">): boolean =>
	HOST.test(hostname) ||
	STEP.test(pathname) ||
	// why: some single-page apps keep their route in the hash
	(/^#!?\//.test(hash) && STEP.test(hash.split("?")[0]));
