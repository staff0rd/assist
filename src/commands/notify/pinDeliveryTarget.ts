type Delivery = { node?: string; app?: boolean };

export function pinDeliveryTarget({ node, app }: Delivery): string {
	if (app)
		return "the iOS app viewing this session, where the user approves it";
	return `the user's desktop notifications${node ? ` on ${node}, the node controlling this session` : ""}`;
}

export function pinConfirmVerb({ app }: Delivery): string {
	return app ? "approves it in the app or runs" : "runs";
}
