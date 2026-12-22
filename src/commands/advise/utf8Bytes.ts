export function utf8Bytes(text: string): number {
	return Buffer.byteLength(text, "utf8");
}
