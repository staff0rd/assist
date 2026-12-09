import { createReadStream } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { localBuildDir } from "../../../extension/localBuildDir";
import { readLocalBuild } from "../../../extension/readLocalBuild";
import { respondJson } from "../../../../shared/web";

export async function localExtensionXpi(
	_req: IncomingMessage,
	res: ServerResponse,
): Promise<void> {
	const build = await readLocalBuild(localBuildDir());
	if (!build) {
		respondJson(res, 404, { error: "no local build (run assist extension)" });
		return;
	}
	res.writeHead(200, {
		"Content-Type": "application/x-xpinstall",
		"Cache-Control": "no-store",
	});
	createReadStream(build.xpiPath).pipe(res);
}
