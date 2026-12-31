import { tailnetSuffix } from "./tailnetSuffix";
import { type TailscaleStatus, tailscaleCli } from "./tailscaleStatus";

export function tailnetFqdn(status: TailscaleStatus): string {
	tailnetSuffix(status);
	const fqdn = status.Self?.DNSName?.replace(/\.$/, "");
	if (!fqdn)
		throw new Error(
			`\`${tailscaleCli()} status --json\` reports no DNS name for this machine`,
		);
	return fqdn;
}
