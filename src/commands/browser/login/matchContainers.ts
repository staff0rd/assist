import { detectPlatform } from "../../../lib/detectPlatform";
import type { AssistConfig } from "../../../shared/types";
import type { LoginContainer } from "../../extension/browserLink/types";
import { createOpRunner } from "../signin/createOpRunner";
import { loginItemId } from "./loginItemId";

type Browser = AssistConfig["browser"];

export type LoginMatch = {
	name: string;
	item: string;
	use: string;
	container?: LoginContainer;
	/** Why the login's 1Password item, and so its container, could not be found. */
	problem?: string;
};

/** Each configured login with its container. 1Password is asked only when there are containers to match. */
export async function matchContainers(
	{ logins = {}, opPath }: Browser,
	containers: LoginContainer[],
): Promise<LoginMatch[]> {
	const containerOf = async (item: string) => {
		if (containers.length === 0) return undefined;
		const op = createOpRunner({
			platform: detectPlatform(),
			configured: opPath,
		});
		const id = await loginItemId(op, item);
		return containers.find(({ itemId }) => itemId === id);
	};
	const matches: LoginMatch[] = [];
	// why: one at a time, so 1Password asks to be unlocked once
	for (const [name, login] of Object.entries(logins)) {
		try {
			const container = await containerOf(login.item);
			matches.push({ name, ...login, container });
		} catch (error) {
			matches.push({ name, ...login, problem: (error as Error).message });
		}
	}
	return matches;
}
