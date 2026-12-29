import { currentCode } from "./currentCode";

const HOLD_MS = 10 * 60 * 1000;

type Held = { login: string; host: string; otpauth: string };

const held = new Map<string, Held>();

/** Keeps what gives a login's one-time codes while its sign-in goes on, in memory only, as each use of the 1Password CLI can ask the user to unlock it again. */
export const heldCodes = {
	hold(request: string, entry: Held): void {
		held.set(request, entry);
		setTimeout(() => {
			if (held.get(request) === entry) held.delete(request);
		}, HOLD_MS).unref();
	},
	codeFor(request: string, login: string, host: string): string | undefined {
		const entry = held.get(request);
		return entry?.login === login && entry.host === host
			? currentCode(entry.otpauth)
			: undefined;
	},
};
