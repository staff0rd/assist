import semver from "semver";

const STATES = ["pending", "failed", "signed"] as const;

export type SigningState = (typeof STATES)[number];

export type SigningRecord = { version: string; state: SigningState };

export function parseSigningRecord(text: string): SigningRecord | undefined {
	try {
		const { version, state } = JSON.parse(text) as Partial<SigningRecord>;
		if (typeof version !== "string" || !semver.valid(version)) return undefined;
		if (!STATES.includes(state as SigningState)) return undefined;
		return { version, state: state as SigningState };
	} catch {
		return undefined;
	}
}
