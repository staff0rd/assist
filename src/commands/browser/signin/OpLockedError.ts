/** The 1Password CLI could not be used because the user has not unlocked or signed in to 1Password. */
export class OpLockedError extends Error {
	override name = "OpLockedError";
}
