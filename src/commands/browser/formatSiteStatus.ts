import type { ProbeResults } from "../extension/browserLink/types";

const ACCESS_NOTES = {
	granted: "granted",
	"not granted":
		"not granted (the first command that acts on the tab asks for it)",
	unsupported: "unsupported (not an assist host or an https:// site)",
};

export function formatSiteStatus({
	contentScript,
	siteAccess,
	noWindow,
	login,
}: ProbeResults["status"]): string {
	if (noWindow)
		return "window: none open for this session; `assist browser tabs --open <url>` opens one";
	const lines = login ? [`login: ${login.name}`] : [];
	if (siteAccess) lines.push(`site access: ${ACCESS_NOTES[siteAccess]}`);
	if (siteAccess === undefined || siteAccess === "granted")
		lines.push(
			`content script: ${contentScript ? "running" : "not running (reload the tab, or update the extension)"}`,
		);
	return lines.join("\n");
}
