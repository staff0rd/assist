export function failAskDocs(message: string): never {
	console.error(`Error: ${message}`);
	process.exit(1);
}
