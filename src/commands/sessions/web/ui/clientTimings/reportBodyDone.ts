import type { ClientRequestTiming } from "../../../shared/ClientTiming";

type Completion = Pick<
	ClientRequestTiming,
	"status" | "headersMs" | "doneMs" | "outcome" | "error"
>;

export function reportBodyDone(
	res: Response,
	elapsed: () => number,
	report: (completion: Completion) => void,
): void {
	const headersMs = elapsed();
	const status = res.status;
	res
		.clone()
		.arrayBuffer()
		.then(
			() =>
				report({
					status,
					headersMs,
					doneMs: elapsed(),
					outcome: res.ok ? "ok" : "http-error",
				}),
			(error: unknown) =>
				report({
					status,
					headersMs,
					doneMs: elapsed(),
					outcome: "body-error",
					error: error instanceof Error ? error.message : String(error),
				}),
		);
}
