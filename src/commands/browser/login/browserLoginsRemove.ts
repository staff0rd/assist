import chalk from "chalk";
import { loadConfig } from "../../../shared/loadConfig";
import type { LoginContainer } from "../../extension/browserLink/types";
import { requestTab } from "../requestTab";
import { containerToRemove } from "./containerToRemove";
import { describeContainer } from "./formatLogins";
import { readContainers } from "./readContainers";

export async function browserLoginsRemove(
	name: string,
	{ server }: { server: string },
): Promise<void> {
	let container: LoginContainer;
	try {
		container = await containerToRemove(
			name,
			loadConfig().browser,
			await readContainers({ server }),
		);
	} catch (error) {
		console.error(chalk.red(`Error: ${(error as Error).message}`));
		process.exit(1);
	}
	const { tabs } = await requestTab(
		{ server },
		{
			op: "tabs",
			action: "remove-login",
			cookieStoreId: container.cookieStoreId,
		},
	);
	console.log(
		`removed container ${describeContainer(container)} with its cookies and site storage${tabs.length ? `, closing ${tabs.length} tab${tabs.length === 1 ? "" : "s"}` : ""}`,
	);
}
