export function extensionApiStub(icon: string): string {
	return `
		const store = {};
		globalThis.browser = {
			runtime: {
				sendMessage: async (message) =>
					message?.type === "assist-link-status"
						? { ok: true, states: globalThis.assistCaptureLinkStates ?? {} }
						: { ok: true },
				getURL: () => ${JSON.stringify(icon)},
				onMessage: { addListener: () => undefined },
			},
			storage: {
				local: {
					get: async () => store,
					set: async (items) => Object.assign(store, items),
				},
			},
		};
	`;
}
