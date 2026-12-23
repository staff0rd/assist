import { quotePowershell } from "./quotePowershell";

/** The PowerShell that starts a program. `args` must hold no spaces, which Start-Process would split on. */
export function startProcessPs1(path: string, args: string[]): string {
	return `Start-Process -FilePath ${quotePowershell(path)} -ArgumentList ${args.map(quotePowershell).join(",")}`;
}
