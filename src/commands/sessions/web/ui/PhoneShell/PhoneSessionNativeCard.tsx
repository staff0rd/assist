import type { ReactNode } from "react";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { PhoneSessionBrowserRequest } from "./PhoneSessionBrowserRequest";
import { PhoneSessionCheck } from "./PhoneSessionCheck";
import { PhoneSessionQuestion } from "./PhoneSessionQuestion";
import { pendingBrowserRequest } from "./pendingBrowserRequest";
import { pendingCheck } from "./pendingCheck";
import { pendingQuestion } from "./pendingQuestion";

/** The card of an open question, check or browser request, or else the children. */
export function PhoneSessionNativeCard({
	session,
	selected,
	socket,
	keyboardOpen,
	children,
}: {
	session: SessionInfo;
	selected: PrPreview | undefined;
	socket: SessionSocket;
	keyboardOpen: boolean;
	children: ReactNode;
}) {
	const shared = { session, socket, keyboardOpen };
	const question = pendingQuestion(selected);
	if (question)
		return (
			<PhoneSessionQuestion
				key={question.requestId}
				sessionId={session.id}
				cwd={session.cwd}
				question={question}
				socket={socket}
				keyboardOpen={keyboardOpen}
			/>
		);
	const check = pendingCheck(selected);
	if (check)
		return (
			<PhoneSessionCheck key={check.requestId} check={check} {...shared} />
		);
	const request = pendingBrowserRequest(selected);
	if (request)
		return (
			<PhoneSessionBrowserRequest
				key={request.requestId}
				request={request}
				{...shared}
			/>
		);
	return children;
}
