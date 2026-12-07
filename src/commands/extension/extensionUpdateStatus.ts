import semver from "semver";
import type { ExtensionUpdateStatus } from "../sessions/shared/ExtensionUpdateStatus";
import type { LatestSignedExtension } from "./fetchLatestSignedExtension";

function releaseVersion(version: string | undefined): string | undefined {
	return version ? semver.coerce(version)?.version : undefined;
}

function newerThan(
	unsigned: LatestSignedExtension["unsigned"],
	connected: string | undefined,
) {
	if (!unsigned || !connected || !semver.valid(connected)) return unsigned;
	return semver.gt(unsigned.version, connected) ? unsigned : undefined;
}

export function extensionUpdateStatus(
	installed: string | undefined,
	signed: Pick<LatestSignedExtension, "latest" | "unsigned"> | undefined,
): ExtensionUpdateStatus {
	const connected = releaseVersion(installed);
	const latest = signed?.latest;
	const behind = Boolean(
		connected &&
		latest &&
		semver.valid(connected) &&
		semver.valid(latest.version) &&
		semver.gt(latest.version, connected),
	);
	return {
		connected: installed,
		latest: latest?.version,
		updateLink: behind ? latest?.update_link : undefined,
		installLink: latest?.update_link,
		behind,
		unsigned: newerThan(signed?.unsigned, connected),
	};
}
