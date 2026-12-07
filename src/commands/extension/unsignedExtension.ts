import semver from "semver";
import type { SigningRecord, SigningState } from "./parseSigningRecord";

export type UnsignedExtension = {
	version: string;
	signing: Exclude<SigningState, "signed">;
};

export function unsignedExtension(
	record: SigningRecord | undefined,
	latestSigned: string | undefined,
): UnsignedExtension | undefined {
	if (!record || record.state === "signed") return undefined;
	if (
		latestSigned &&
		semver.valid(latestSigned) &&
		!semver.gt(record.version, latestSigned)
	)
		return undefined;
	return { version: record.version, signing: record.state };
}
