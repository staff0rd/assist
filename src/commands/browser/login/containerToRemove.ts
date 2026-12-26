import type { AssistConfig } from "../../../shared/types";
import type { LoginContainer } from "../../extension/browserLink/types";
import { describeContainer } from "./formatLogins";
import { matchContainers } from "./matchContainers";

const BY_ID =
	"to remove a container by its ID, pass one that `assist browser logins` lists";

/** The container of the configured login called `name`, or else the only one with that name or ID. */
export async function containerToRemove(
	name: string,
	browser: AssistConfig["browser"],
	containers: LoginContainer[],
): Promise<LoginContainer> {
	const { logins = {} } = browser;
	if (Object.hasOwn(logins, name)) {
		// why: another repo's login of the same name has its own container, so the name alone is not enough
		const [{ container, problem }] = await matchContainers(
			{ ...browser, logins: { [name]: logins[name] } },
			containers,
		);
		if (problem !== undefined) throw new Error(`${problem}; ${BY_ID}`);
		if (!container)
			throw new Error(`the login ${JSON.stringify(name)} has no container`);
		return container;
	}
	const found = containers.filter(
		(container) => container.name === name || container.cookieStoreId === name,
	);
	if (found.length === 1) return found[0];
	if (found.length === 0)
		throw new Error(
			`there is no login or container ${JSON.stringify(name)}; run \`assist browser logins\``,
		);
	throw new Error(
		[
			`${found.length} containers are called ${JSON.stringify(name)}; pass the ID of one:`,
			...found.map((container) => `  ${describeContainer(container)}`),
		].join("\n"),
	);
}
