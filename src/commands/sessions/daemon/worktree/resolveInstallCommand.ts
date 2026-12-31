import { detectInstallCommand } from "./detectInstallCommand";

export function resolveInstallCommand(
	worktreePath: string,
	install: true | string,
): string | null {
	if (typeof install === "string") return install;
	return detectInstallCommand(worktreePath);
}
