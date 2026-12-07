import type { ExtensionUpdateStatus } from "../sessions/shared/ExtensionUpdateStatus";

function signedLine(status: ExtensionUpdateStatus): string {
	if (!status.latest)
		return "latest signed: unknown (updates.json unreachable)";
	if (status.behind)
		return `latest signed: v${status.latest} (behind; the assist web UI offers the install link)`;
	if (status.unsigned) return `latest signed: v${status.latest} (installed)`;
	return `latest signed: v${status.latest} (up to date)`;
}

export function formatExtensionUpdate(status: ExtensionUpdateStatus): string {
	const { unsigned } = status;
	if (!unsigned) return signedLine(status);
	const state =
		unsigned.signing === "failed" ? "signing failed" : "pending signing";
	return `${signedLine(status)}\nlatest released: v${unsigned.version} (${state}; not installable yet)`;
}
