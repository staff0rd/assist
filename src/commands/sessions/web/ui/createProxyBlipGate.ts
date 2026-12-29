const PROXY_UNREACHABLE = new Set([502, 504]);

export type ProxyBlipGate = {
	shouldRecord: (status: number) => boolean;
	reset: () => void;
};

export function createProxyBlipGate(): ProxyBlipGate {
	let consecutive = 0;
	return {
		shouldRecord: (status) => {
			if (!PROXY_UNREACHABLE.has(status)) {
				consecutive = 0;
				return true;
			}
			consecutive++;
			return consecutive === 2;
		},
		reset: () => {
			consecutive = 0;
		},
	};
}
