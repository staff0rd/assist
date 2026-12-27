import type { WindowOwner } from "../../../../extension/browserLink/types";
import { errorMessage } from "../errorMessage";
import { agentTabs } from "./agentTabs";
import { markWindow } from "./markWindow";
import type { UpdateDeps } from "./types";

/** Opens a page in each session's window that says whose it is, for the new extension to read after a restart. Uses only commands that older extensions know. */
export async function markWindows(
	{ agent, owners, port }: Pick<UpdateDeps, "agent" | "owners" | "port">,
	profile: string,
	code: string,
) {
	const tabs = agentTabs(agent, profile);
	const page = { server: `http://localhost:${port}`, code };
	const marked: { owner: WindowOwner; tabId: number }[] = [];
	for (const owner of await owners())
		try {
			const tabId = await markWindow(tabs, owner, page);
			if (tabId !== undefined) marked.push({ owner, tabId });
		} catch (error) {
			console.log(
				`extension update: could not mark the window of ${owner.session ?? "commands outside a session"}: ${errorMessage(error)}`,
			);
		}
	return {
		count: marked.length,
		/** Closes the pages again, for when Firefox was not restarted. */
		async undo(): Promise<void> {
			for (const { owner, tabId } of marked)
				await tabs(owner, { action: "close", tabId }).catch(() => undefined);
		},
	};
}
