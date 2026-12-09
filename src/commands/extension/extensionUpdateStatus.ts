import type { ExtensionUpdateStatus } from "../sessions/shared/ExtensionUpdateStatus";
import { localXpiRoute } from "../sessions/shared/localXpiRoute";
import { isNewerBuild } from "./isNewerBuild";
import type { LocalBuild } from "./readLocalBuild";

export function extensionUpdateStatus(
	installed: string | undefined,
	build: Pick<LocalBuild, "version"> | undefined,
): ExtensionUpdateStatus {
	return {
		connected: installed,
		latest: build?.version,
		installLink: build
			? `${localXpiRoute}?v=${encodeURIComponent(build.version)}`
			: undefined,
		behind: Boolean(
			installed && build && isNewerBuild(build.version, installed),
		),
	};
}
