import { spawnSync } from "node:child_process";
import { commitOnLatestMainWithoutRebase } from "./commitOnLatestMainWithoutRebase";
import { gitOutput } from "./gitOutput";

const ATTEMPTS = 5;

export function mainFile(path: string): string | undefined {
	try {
		return gitOutput(["show", `origin/main:${path}`]);
	} catch {
		return undefined;
	}
}

export function pushFileToMain(options: {
	path: string;
	source: string;
	message: string;
	skipReason: () => string | undefined;
}): void {
	const blob = gitOutput(["hash-object", "-w", options.source]);
	for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
		gitOutput(["fetch", "origin", "main"]);
		const skip = options.skipReason();
		if (skip) {
			console.log(skip);
			return;
		}
		const commit = commitOnLatestMainWithoutRebase(
			options.path,
			blob,
			options.message,
		);
		const { status } = spawnSync(
			"git",
			["push", "origin", `${commit}:refs/heads/main`],
			{ stdio: "inherit" },
		);
		if (status === 0) {
			console.log(`Published ${options.path} to main.`);
			return;
		}
		console.log(`Push attempt ${attempt} rejected; retrying.`);
	}
	throw new Error(`Failed to publish ${options.path} to main`);
}
