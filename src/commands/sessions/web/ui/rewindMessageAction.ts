import { rewindReplies } from "./useSessionSocket/rewindReplies";

type SendFn = (msg: object) => void;

export function rewindMessageAction(send: SendFn) {
	return (id: string, rewindTo: string) => {
		const { requestId, reply } = rewindReplies.await();
		send({ type: "rewind", sessionId: id, rewindTo, requestId });
		return reply;
	};
}
