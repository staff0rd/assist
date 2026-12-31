export const withClosing = (text: string, closing?: () => string): string =>
	closing ? `${text}\n\n${closing()}` : text;
