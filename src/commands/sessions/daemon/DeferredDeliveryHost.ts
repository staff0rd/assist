import type { Session } from "./types";

export type DeferredDeliveryHost = {
	session: (id: string) => Session | undefined;
	update: (mutate: () => boolean) => void;
	io: { typePrompt: (id: string, text: string) => unknown };
};
