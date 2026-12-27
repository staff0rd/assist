// why: a browser command's output holds text from web pages, which must not be read as a message from assist
export const isBrowserCommand = ({ argv }: { argv: string[] }): boolean =>
	argv[0] === "browser";
