export function quotePowershell(value: string): string {
	// why: PowerShell also ends a quoted string at a curly single quote
	return `'${value.replace(/['‘’‚‛]/g, "$&$&")}'`;
}
