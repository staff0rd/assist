import { isNewerBuild } from "../extension/isNewerBuild";
import { localBuildDir } from "../extension/localBuildDir";
import { readLocalBuild } from "../extension/readLocalBuild";

/** The version of the extension build packed on this computer, if it is newer than `installed`. */
export async function newerPackedVersion(
	installed: string,
): Promise<string | undefined> {
	const build = await readLocalBuild(localBuildDir());
	return build && isNewerBuild(build.version, installed)
		? build.version
		: undefined;
}
