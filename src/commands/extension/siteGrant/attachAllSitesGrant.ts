import { sitePermissions } from "./sitePermissions";
import { ALL_SITES_HASH, SCREENSHOT_ORIGIN } from "./types";

const ALL_SITES = { origins: [SCREENSHOT_ORIGIN] };

const KEPT =
	"Allowed. Firefox did not take it back, as it keeps this for an extension installed by policy.";

export async function attachAllSitesGrant(
	root: ParentNode = document,
): Promise<void> {
	const allow = root.querySelector<HTMLButtonElement>("[data-grant-all-sites]");
	const remove = root.querySelector<HTMLButtonElement>(
		"[data-remove-all-sites]",
	);
	const status = root.querySelector<HTMLElement>("[data-all-sites-status]");
	const permissions = sitePermissions();
	if (!allow || !remove || !status || !permissions) return;
	const show = async () => {
		const { origins } = await permissions.getAll();
		const granted = origins?.includes(SCREENSHOT_ORIGIN) ?? false;
		status.textContent = granted ? "Allowed" : "Not allowed";
		allow.hidden = granted;
		remove.hidden = !granted;
	};
	const change = (changing: Promise<boolean>) =>
		void changing.catch(() => false).then(show);
	allow.addEventListener("click", () => change(permissions.request(ALL_SITES)));
	remove.addEventListener("click", async () => {
		const removed = await permissions.remove(ALL_SITES).catch(() => false);
		await show();
		if (!removed) status.textContent = KEPT;
	});
	permissions.onAdded?.addListener(() => void show());
	permissions.onRemoved?.addListener(() => void show());
	await show();
	if (location.hash === ALL_SITES_HASH) allow.focus();
}
