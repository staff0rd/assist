import type { LoginContainer } from "../../extension/browserLink/types";
import type { LoginMatch } from "./matchContainers";

function containerNote({ container, problem }: LoginMatch): string {
	if (problem !== undefined) return `unknown: ${problem}`;
	return container?.cookieStoreId ?? "none yet";
}

export function describeContainer(container: LoginContainer): string {
	return `${container.cookieStoreId} ${JSON.stringify(container.name)} (1Password item ${container.itemId})`;
}

export function formatLogins(
	matches: LoginMatch[],
	containers: LoginContainer[],
): string {
	const lines = matches.flatMap((match) => [
		match.name,
		`  item: ${match.item}`,
		`  use: ${match.use}`,
		`  container: ${containerNote(match)}`,
	]);
	if (matches.length === 0) lines.push("no logins are configured here");
	const matched = matches.map(({ container }) => container?.cookieStoreId);
	const others = containers.filter(
		({ cookieStoreId }) => !matched.includes(cookieStoreId),
	);
	if (others.length > 0)
		lines.push(
			"",
			"containers not matched to a login configured here (another repo's, or no longer configured):",
			...others.map((container) => `  ${describeContainer(container)}`),
		);
	return lines.join("\n");
}
