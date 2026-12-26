import type { TabSummary } from "../extension/browserLink/types";

export function formatTabs(tabs: TabSummary[]): string {
	if (tabs.length === 0) return "no open tabs";
	return tabs
		.map((tab) =>
			[
				`${tab.id}${tab.active ? "*" : ""}`,
				...(tab.windowId === undefined ? [] : [`window=${tab.windowId}`]),
				...(tab.login === undefined ? [] : [`login=${tab.login}`]),
				tab.url ?? "(no url)",
				...(tab.title ? [JSON.stringify(tab.title)] : []),
			].join(" "),
		)
		.join("\n");
}
