import type { TabsAction } from "./types";

const FAILED: Record<TabsAction["action"], string> = {
	list: "list the tabs",
	open: "open the tab",
	"open-login": "open the tab",
	close: "close the tab",
	focus: "focus the tab",
	"remove-login": "remove the container",
};

export function tabsError(
	action: TabsAction["action"],
	error: unknown,
): string {
	return `could not ${FAILED[action]}: ${error instanceof Error ? error.message : String(error)}`;
}
