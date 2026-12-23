import type { SessionClient } from "./broadcast";

/** The connections other nodes opened to this one, by the node's name when it gave one. */
export class PeerClients extends Map<SessionClient, string | undefined> {
	names = (): string[] =>
		[...this.values()].filter((name) => name !== undefined);

	latestFrom(node: string): SessionClient | undefined {
		let latest: SessionClient | undefined;
		for (const [client, name] of this) if (name === node) latest = client;
		return latest;
	}
}
