import type { BrowserIdentity } from "../extension/browserLink/types";

export const paneBrowserName = ({
	name,
	agentProfile,
}: BrowserIdentity): string => agentProfile ?? `${name} (your own)`;
