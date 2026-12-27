import {
	RELAY_STREAM_TYPE,
	type RelayedAsk,
	type RelayLine,
} from "../extension/browserLink/types";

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

export async function readRelayResponse(
	response: Response,
	prompt: {
		onWaiting: (wants: string, id: string, ask?: RelayedAsk) => void;
		onAnswered: () => void;
	},
): Promise<{ status: number; body: unknown }> {
	if (!response.headers.get("content-type")?.includes(RELAY_STREAM_TYPE))
		return {
			status: response.status,
			body: await response.json().catch(() => ({})),
		};
	for await (const text of linesOf(response)) {
		const line = JSON.parse(text) as RelayLine;
		if ("status" in line) return line;
		if ("answered" in line) prompt.onAnswered();
		else prompt.onWaiting(line.waitingTo, line.id, line.ask);
	}
	return {
		status: 502,
		body: { error: "the assist web server stopped before answering" },
	};
}
