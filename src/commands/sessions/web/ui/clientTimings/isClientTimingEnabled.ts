import { isNativePlatform } from "../isNativeApp";

let enabled = isNativePlatform;

export function isClientTimingEnabled(): boolean {
	return enabled;
}

export function setClientTimingEnabled(value: boolean): void {
	enabled = value;
}
