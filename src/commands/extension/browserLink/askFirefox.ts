import { withinMs } from "./withinMs";

const FIREFOX_TIMEOUT_MS = 1_000;

export function askFirefox<T>(work: Promise<T>): Promise<T> {
	return withinMs(work, FIREFOX_TIMEOUT_MS);
}
