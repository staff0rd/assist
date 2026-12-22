import { formatLocalTime } from "../../../shared/formatLocalTime";
import { grantItem } from "../siteGrant/grantItem";
import { browserApi } from "./browserApi";
import { endRunAllowance } from "./endRunAllowance";
import { storedRunAllowances } from "./storedRunAllowances";
import { RUN_ALLOWANCES_KEY } from "./types";

export async function attachRunAllowances(
	root: ParentNode = document,
): Promise<void> {
	const list = root.querySelector<HTMLElement>("[data-allowances]");
	const empty = root.querySelector<HTMLElement>("[data-allowances-empty]");
	if (!list || !empty) return;
	let expiry: ReturnType<typeof setTimeout> | undefined;

	const render = async () => {
		const allowances = await storedRunAllowances();
		allowances.sort((a, b) => a.host.localeCompare(b.host));
		list.replaceChildren(
			...allowances.map(({ host, endsAt }) =>
				grantItem({
					name: host,
					detail: `Until ${formatLocalTime(endsAt)}`,
					action: "End now",
					actionLabel: `End scripts allowance for ${host}`,
					onAction: () => void endRunAllowance(host).finally(render),
				}),
			),
		);
		empty.hidden = allowances.length > 0;
		clearTimeout(expiry);
		if (allowances.length === 0) return;
		const nextEnd = Math.min(...allowances.map(({ endsAt }) => endsAt));
		expiry = setTimeout(render, nextEnd - Date.now());
	};

	browserApi()?.storage?.onChanged.addListener((changes) => {
		if (RUN_ALLOWANCES_KEY in changes) void render();
	});
	await render();
}
