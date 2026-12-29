import type { BrowserRequest, RelayLine } from "../extension/browserLink/types";
import { announcePrompt } from "./announcePrompt";
import { askedOf } from "./askedOf";
import type { createHandover } from "./createHandover";
import type { RelayResult } from "./readRelayResponse";

type Waiting = Extract<RelayLine, { waitingTo: string }>;

/** Follows a request's prompts: tells the user's session about each, and hands the first to the daemon if it takes it. */
export function createPromptWatch(
	server: string,
	request: BrowserRequest,
	handover?: ReturnType<typeof createHandover>,
) {
	let open:
		| { wants: string; shown?: ReturnType<typeof announcePrompt> }
		| undefined;
	let closedFor: string | undefined;

	function answered(): void {
		open?.shown?.close();
		open = undefined;
	}

	return {
		waiting({ waitingTo: wants, id, ask, held }: Waiting): void {
			if (open?.shown?.askAgain({ wants, id, ask })) return;
			answered();
			const prompt: typeof open = { wants };
			open = prompt;
			const announce = () => {
				prompt.shown = announcePrompt(
					server,
					request,
					{ wants, id, ask },
					(reason) => {
						closedFor = `the request to let assist ${wants} closed before the user answered it: ${reason}`;
					},
				);
			};
			if (!handover || !held) return announce();
			void handover.offer(id, askedOf(wants, ask)).then((taken) => {
				if (!taken && open === prompt) announce();
			});
		},
		answered,
		/** What the user is being asked, if anything. */
		asking: (): string | undefined => open?.wants,
		/** The result, saying why its prompt closed when that was not the user's doing. */
		explain(result: RelayResult): RelayResult {
			const failed =
				(result.body as { ok?: boolean } | undefined)?.ok === false;
			if (closedFor === undefined || !failed) return result;
			return {
				...result,
				body: { ...(result.body as object), error: closedFor },
			};
		},
	};
}
