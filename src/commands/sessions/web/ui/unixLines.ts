/** A body edited on github.com has CRLF line endings, which hide its sections. */
export function unixLines(body: string): string {
	return body.replace(/\r\n/g, "\n");
}
