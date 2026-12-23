import { localSessionId } from "./localSessionId";
import { splitNodeSessionId, toNodeSessionId } from "./splitNodeSessionId";

/** Translates a session id as `localNode` lists it to the id `viewer` lists it under. */
export function sessionIdSeenFrom(
	viewer: string,
	localNode: string,
	id: string,
): string {
	return splitNodeSessionId(id)
		? localSessionId(id, viewer)
		: toNodeSessionId(localNode, id);
}
