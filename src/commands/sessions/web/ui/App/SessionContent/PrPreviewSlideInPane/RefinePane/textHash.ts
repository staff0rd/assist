export function textHash(text: string): string {
	let h = 5381;
	for (let i = 0; i < text.length; i += 1)
		h = (Math.imul(h, 33) ^ text.charCodeAt(i)) >>> 0;
	return h.toString(36);
}
