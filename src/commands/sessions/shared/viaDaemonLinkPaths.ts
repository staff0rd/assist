export const LINK_UPDATE_STATUS_PATH = "/api/updates/link-status";

export const RESTART_WEB_VIA_LINK_PATH = "/api/updates/restart-web";

export const BRANCH_START_PATH = "/api/branch-start";

export const viaDaemonLinkPaths: ReadonlySet<string> = new Set([
	LINK_UPDATE_STATUS_PATH,
	RESTART_WEB_VIA_LINK_PATH,
	BRANCH_START_PATH,
]);
