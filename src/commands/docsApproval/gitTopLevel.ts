import { runGit } from "./runGit";

export function gitTopLevel(): string {
	return runGit(["rev-parse", "--show-toplevel"], {
		cwd: process.cwd(),
	}).replace(/\r?\n$/, "");
}
