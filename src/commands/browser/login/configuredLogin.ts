import type { AssistConfig } from "../../../shared/types";

type Logins = NonNullable<AssistConfig["browser"]["logins"]>;

export function configuredLogin(
	name: string,
	logins: Logins = {},
): Logins[string] {
	if (Object.hasOwn(logins, name)) return logins[name];
	const names = Object.keys(logins);
	throw new Error(
		names.length === 0
			? `there is no login ${JSON.stringify(name)}: this repo has none configured; add it under browser.logins (see \`assist browser open --help\`)`
			: `there is no login ${JSON.stringify(name)}; the configured logins are ${names.join(", ")}`,
	);
}
