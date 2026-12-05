type TugConfig = {
	threshold: number;
	wheelStep: number;
	wheelMax: number;
	wheelSettle: number;
};

type TugOutput = { setPull: (px: number) => void; expand: () => void };

export function createTug(config: TugConfig, out: TugOutput) {
	let base: number | undefined;
	let pull = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const set = (px: number) => {
		if (px === pull) return;
		pull = px;
		out.setPull(px);
	};
	const reset = () => {
		clearTimeout(timer);
		base = undefined;
		set(0);
	};
	const release = () => {
		const past = pull >= config.threshold;
		reset();
		if (past) out.expand();
	};
	return {
		touchStart: reset,
		touchMove(y: number, atBottom: boolean) {
			if (!atBottom) return reset();
			base ??= y;
			set(Math.max(0, base - y));
		},
		touchEnd: release,
		wheel(deltaY: number, atBottom: boolean) {
			if (deltaY === 0) return;
			if (!atBottom || deltaY < 0) return reset();
			clearTimeout(timer);
			const step = Math.min(deltaY, config.wheelStep);
			set(Math.min(config.wheelMax, pull + step));
			timer = setTimeout(release, config.wheelSettle);
		},
		cancel: reset,
	};
}
