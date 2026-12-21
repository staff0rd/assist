type ScanLingerOptions = {
	lingerMs: number;
	show: () => void;
	hide: () => void;
};

export function createScanLinger({ lingerMs, show, hide }: ScanLingerOptions) {
	let active = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	return {
		begin(): () => void {
			clearTimeout(timer);
			timer = undefined;
			active++;
			show();
			let released = false;
			return () => {
				if (released) return;
				released = true;
				active--;
				if (active > 0) return;
				timer = setTimeout(() => {
					timer = undefined;
					hide();
				}, lingerMs);
			};
		},
	};
}
