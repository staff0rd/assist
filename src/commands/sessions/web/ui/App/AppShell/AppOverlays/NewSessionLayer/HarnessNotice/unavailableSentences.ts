import type { Unavailability } from "../../../../../../../../../shared/harnessAdapters/types";

const ended = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

export function unavailableSentences({
	reason,
	remediation,
}: Pick<Unavailability, "reason" | "remediation">): string {
	const next = remediation.charAt(0).toUpperCase() + remediation.slice(1);
	return `${ended(reason)} ${ended(next)}`;
}
