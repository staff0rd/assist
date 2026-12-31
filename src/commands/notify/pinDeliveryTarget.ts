import type { PinDestination, PinRule } from "./PinDelivery";

const NODE_ROLE: Record<PinRule, string> = {
	"active-viewer": "the node controlling this session",
	"last-used-dashboard": "the node whose dashboard the user used last",
	local: "the node this session runs on",
};

export function pinDeliveryTarget({ node, rule, app }: PinDestination): string {
	if (app)
		return `the iOS app viewing this session through ${node}, where the user approves it`;
	return `the user's desktop notifications on ${node}, ${NODE_ROLE[rule]}`;
}

export function pinConfirmVerb({ app }: Pick<PinDestination, "app">): string {
	return app ? "approves it in the app or runs" : "runs";
}
