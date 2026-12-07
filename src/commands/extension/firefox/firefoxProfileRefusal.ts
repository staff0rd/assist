import type { FirefoxProfile } from "./listFirefoxProfiles";

export function firefoxProfileRefusal(
	name: string,
	profiles: FirefoxProfile[],
	running: boolean,
): string | undefined {
	if (!profiles.some((profile) => profile.name === name)) {
		const names = profiles.map((profile) => profile.name).join(", ");
		return `no Firefox profile named "${name}"${names ? ` — existing profiles: ${names}` : ""}`;
	}
	if (running)
		return "Firefox is running — quit every Firefox and Firefox Developer Edition window, then re-run (Firefox rewrites profiles.ini on exit)";
	return undefined;
}
