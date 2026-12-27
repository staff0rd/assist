import {
	type BrowserChoice,
	type BrowserRequest,
	RELAY_STREAM_TYPE,
	RESUME_REQUEST_PATH,
} from "../extension/browserLink/types";

/** Sends a request to the web server, or takes over the open one that `resume` names. */
export function sendRelayRequest(
	server: string,
	request: BrowserRequest & { browser: BrowserChoice },
	resume: { server: string; id: string } | undefined,
	signal: AbortSignal,
): Promise<Response> {
	const url = resume
		? `${resume.server}${RESUME_REQUEST_PATH}`
		: `${server}/api/browser`;
	return fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: `${RELAY_STREAM_TYPE}, application/json`,
		},
		body: JSON.stringify(resume ? { id: resume.id } : request),
		signal,
	});
}
