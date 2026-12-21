import { showAssistToast } from "./showAssistToast";

export async function copyTargetLink(
	link: () => Promise<string>,
): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(await link());
		showAssistToast("Copied link to this email", true);
		return true;
	} catch (error) {
		showAssistToast(
			error instanceof Error ? error.message : String(error),
			false,
		);
		return false;
	}
}
