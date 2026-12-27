import type { RelayLine } from "../../../extension/browserLink/types";

export type RelayListener = { write: (line: RelayLine) => void };

export type HeldRequest = {
	id?: string;
	waiting?: RelayLine;
	outcome?: RelayLine;
	listener?: RelayListener;
	resumed: boolean;
	timer?: ReturnType<typeof setTimeout>;
};
