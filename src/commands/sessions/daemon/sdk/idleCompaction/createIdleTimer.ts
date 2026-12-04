export function createIdleTimer(onFire: () => void) {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let idleSince = 0;
	const clear = () => {
		if (timer) clearTimeout(timer);
		timer = undefined;
	};
	return {
		arm: (since: number, idleMinutes: number) => {
			clear();
			idleSince = since;
			const wait = idleMinutes * 60_000 - (Date.now() - since);
			timer = setTimeout(
				() => {
					timer = undefined;
					onFire();
				},
				Math.max(0, wait),
			);
			timer.unref?.();
		},
		clear,
		idleSince: () => idleSince,
		idleMs: () => Date.now() - idleSince,
	};
}
