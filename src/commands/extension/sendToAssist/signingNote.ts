import gt from "semver/functions/gt";
import valid from "semver/functions/valid";

export function signingNote(
	unsigned: { version: string; signing: string } | undefined,
	installed: string,
): string {
	if (!unsigned || !valid(unsigned.version) || !gt(unsigned.version, installed))
		return "";
	const state =
		unsigned.signing === "failed" ? "signing failed" : "pending signing";
	return ` · v${unsigned.version} ${state}`;
}
