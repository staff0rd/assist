const DENIED = "Did not allow assist to ";

export const browserDenial = {
	text: (wants: string): string => `${DENIED}${wants}`,
	matches: (reply: string): boolean => reply.startsWith(DENIED),
};
