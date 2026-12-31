import { inWebSession } from "../shared/inWebSession";

export function currentSessionId(): string {
	if (!inWebSession())
		throw new Error("This is not a session managed by the sessions daemon");
	return process.env.ASSIST_SESSION_ID as string;
}
