import { showNotification } from "../../../notify/showNotification";

export function showPinNotification(title: unknown, message: unknown): boolean {
	if (typeof title !== "string" || typeof message !== "string") return false;
	try {
		return showNotification({ title, message });
	} catch {
		return false;
	}
}
