/** Why a linked node did not take a sign-in, when the reply is not from its sign-in route, which always answers in JSON. */
export function unansweredByPeer(
	response: Response,
	node: string | undefined,
): string | undefined {
	const isJson = response.headers
		.get("Content-Type")
		?.includes("application/json");
	if (!node || isJson) return undefined;
	if (response.status === 404)
		return `assist's web server on ${node} is too old to take a sign-in, so nothing was filled. Update assist there and restart its web server`;
	return `assist's web server on ${node} could not be reached, so check the page in Firefox before trying again`;
}
