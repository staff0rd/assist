import type { NodeLinks } from "./NodeLinks";

export function linkUnavailableReason(
	links: NodeLinks,
	node: string,
): string | undefined {
	const status = links.nodes().links.find((link) => link.name === node);
	if (!status)
		return `${node} is not a linked node (link state: unknown); see assist sessions nodes`;
	if (status.state === "connected") return undefined;
	const detail = status.error ? `: ${status.error}` : "";
	return `${node} link is ${status.state}${detail}; run assist sessions nodes doctor ${node}`;
}
