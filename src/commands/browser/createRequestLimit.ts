/** A time limit on a request that can stop while the user is asked. */
export function createRequestLimit(ms: number) {
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	const pause = () => clearTimeout(timer);
	const start = () => {
		pause();
		timer = setTimeout(
			() => controller.abort(new DOMException("no answer", "TimeoutError")),
			ms,
		);
	};
	start();
	return { signal: controller.signal, start, pause };
}
