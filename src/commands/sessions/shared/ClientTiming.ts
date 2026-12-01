export type ClientRequestTiming = {
	kind: "request";
	rid: string;
	at: string;
	method: string;
	path: string;
	status?: number;
	headersMs?: number;
	doneMs: number;
	outcome: "ok" | "http-error" | "body-error" | "network-error" | "timeout";
	error?: string;
};

type ClientScreenTiming = {
	kind: "screen";
	screen: string;
	key?: string;
	at: string;
	doneMs: number;
};

export type ClientTiming = ClientRequestTiming | ClientScreenTiming;
