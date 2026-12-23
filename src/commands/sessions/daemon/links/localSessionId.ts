import { splitNodeSessionId } from "./splitNodeSessionId";

/** The id a session has on `localNode`, which lists its own sessions without a node. */
export function localSessionId(id: string, localNode: string): string {
	const split = splitNodeSessionId(id);
	return split?.node === localNode ? split.id : id;
}
