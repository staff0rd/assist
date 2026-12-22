export function staleRefError(ref: string): string {
	return `${ref} is not on the page any more; re-run \`assist browser read\` for fresh refs`;
}
