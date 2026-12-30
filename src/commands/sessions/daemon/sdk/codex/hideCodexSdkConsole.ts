import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";

let hiddenSpawn: typeof childProcess.spawn | undefined;

function isCodexSdkTurn(args: unknown): args is string[] {
	return (
		Array.isArray(args) &&
		args[0] === "exec" &&
		args[1] === "--experimental-json"
	);
}

/* why: the Codex SDK spawns codex.exe for every turn without windowsHide and
 * offers no spawn option, so under the console-less daemon each turn opens a
 * terminal window. Syncing the patched builtin is what reaches the SDK's own
 * named `spawn` import. */
export function hideCodexSdkConsole(): void {
	if (process.platform !== "win32" || childProcess.spawn === hiddenSpawn)
		return;
	hiddenSpawn = new Proxy(childProcess.spawn, {
		apply(spawn, self, [command, args, options, ...rest]) {
			return Reflect.apply(
				spawn,
				self,
				isCodexSdkTurn(args)
					? [command, args, { ...options, windowsHide: true }, ...rest]
					: [command, args, options, ...rest],
			);
		},
	});
	childProcess.spawn = hiddenSpawn;
	syncBuiltinESMExports();
}
