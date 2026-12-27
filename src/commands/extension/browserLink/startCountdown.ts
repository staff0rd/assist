/** Counts down on `label`, or hides it when there is no time limit. Returns a function that stops it. */
export function startCountdown(
	label: HTMLElement,
	timeoutMs: number | undefined,
	onTimeout: () => void,
): () => void {
	label.hidden = timeoutMs === undefined;
	if (timeoutMs === undefined) return () => {};
	const deadline = Date.now() + timeoutMs;
	const tick = () => {
		const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
		label.textContent = `Declines automatically in ${seconds}s`;
		if (seconds === 0) onTimeout();
	};
	const timer = setInterval(tick, 1000);
	tick();
	return () => clearInterval(timer);
}
