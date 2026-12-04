import { useEffect, useRef } from "react";
import type { HotkeyBindings } from "../../../../../../../shared/hotkeys/defaultHotkeys";
import { apiFetch } from "../../../apiFetch";
import { reportCaughtError } from "../../../clientFailures/reportCaughtError";
import { hotkeyBindingsStore } from "../../hotkeyBindingsStore";

const CONTEXT = "hotkey bindings";

type Outcome = "done" | "network-error";

async function fetchBindings(isRetry: boolean): Promise<Outcome> {
	let res: Response;
	try {
		res = await apiFetch("/api/hotkeys", { capture: isRetry });
	} catch (error) {
		if (isRetry) reportCaughtError(error, CONTEXT);
		return "network-error";
	}
	if (res.ok) hotkeyBindingsStore.set((await res.json()) as HotkeyBindings);
	else if (!isRetry)
		reportCaughtError(new Error(`HTTP ${res.status}`), CONTEXT);
	return "done";
}

export function useLoadHotkeyBindings(reconnecting: boolean): void {
	const awaitingReconnect = useRef(false);
	const wasReconnecting = useRef(reconnecting);

	useEffect(() => {
		void fetchBindings(false).then((outcome) => {
			awaitingReconnect.current = outcome === "network-error";
		});
	}, []);

	useEffect(() => {
		const reconnected = wasReconnecting.current && !reconnecting;
		wasReconnecting.current = reconnecting;
		if (!reconnected || !awaitingReconnect.current) return;
		awaitingReconnect.current = false;
		void fetchBindings(true).then((outcome) => {
			awaitingReconnect.current = outcome === "network-error";
		});
	}, [reconnecting]);
}
