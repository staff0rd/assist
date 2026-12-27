import {
	RELAY_STREAM_TYPE,
	type RelayLine,
} from "../extension/browserLink/types";

type WaitingLine = Extract<RelayLine, { waitingTo: string }>;

export type RelayResult = { status: number; body: unknown };

async function* linesOf(response: Response): AsyncGenerator<string> {
	const decoder = new TextDecoder();
	let buffered = "";
	for await (const chunk of response.body ?? []) {
		buffered += decoder.decode(chunk, { stream: true });
		const lines = buffered.split("\n");
		buffered = lines.pop() ?? "";
		yield* lines;
	}
}

/** Reads until the command's result, or until another process takes the request over. */
export async function readRelayResponse(
	response: Response,
	prompt: { onWaiting: (line: WaitingLine) => void; onAnswered: () => void },
): Promise<RelayResult | "handed over"> {
	if (!response.headers.get("content-type")?.includes(RELAY_STREAM_TYPE))
		return {
			status: response.status,
			body: await response.json().catch(() => ({})),
		};
	for await (const text of linesOf(response)) {
		if (!text) continue;
		const line = JSON.parse(text) as RelayLine;
		if ("status" in line) return line;
		if ("handedOver" in line) return "handed over";
		if ("answered" in line) prompt.onAnswered();
		else prompt.onWaiting(line);
	}
	return {
		status: 502,
		body: { error: "the assist web server stopped before answering" },
	};
}
