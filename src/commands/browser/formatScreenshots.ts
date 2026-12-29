import type { ProbeResults } from "../extension/browserLink/types";

/** Says whether a screenshot would first ask the user, which is separate from site access. */
export function formatScreenshots({
	screenshots,
}: ProbeResults["status"]): string {
	if (screenshots === undefined)
		return "screenshots: unknown, as the extension did not say whether they are allowed";
	return screenshots
		? "screenshots: allowed on every site"
		: "screenshots: not allowed (the first `assist browser screenshot` asks once, for every site)";
}
