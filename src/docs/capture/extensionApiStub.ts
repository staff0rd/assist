export function extensionApiStub(
	icon: string,
	stored: Record<string, unknown> = {},
): string {
	return `
		const store = ${JSON.stringify(stored)};
		globalThis.browser = {
			runtime: {
				sendMessage: async (message) =>
					message?.type === "assist-link-status"
						? {
								ok: true,
								states: globalThis.assistCaptureLinkStates ?? {},
								boards: globalThis.assistCaptureLinkBoards ?? {},
							}
						: { ok: true, clones: ["api", "sandbox", "website"] },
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
