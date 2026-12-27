import type { WindowOwner } from "../../../extension/browserLink/types";

type OpenRequest = { owner?: WindowOwner; wants?: string };

function place({ session }: WindowOwner = {}): string {
	if (session === undefined) return "";
	if (session.startsWith("terminal-")) return " in a terminal";
	return ` in session ${session.split("-").at(-1)}`;
}

/** What has to happen before no browser command or request is open, naming a request that waits on the user first. */
export function describeOpenRequest(open: OpenRequest[]): string | undefined {
	const asking = open.find(({ wants }) => wants !== undefined);
	if (asking)
		return `the user answers the request to let assist ${asking.wants}${place(asking.owner)}`;
	return open[0] && `the browser command${place(open[0].owner)} finishes`;
}
