import { type RefObject, useEffect, useRef } from "react";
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

type LoadState = {
	awaitingReconnect: RefObject<boolean>;
	wasReconnecting: RefObject<boolean>;
	reconnects: RefObject<number>;
};

function load(state: LoadState, isRetry: boolean): void {
	const reconnectsAtStart = state.reconnects.current;
	void fetchBindings(isRetry).then((outcome) => {
		if (outcome !== "network-error") return;
		const reconnectedMeanwhile = state.reconnects.current !== reconnectsAtStart;
		if (reconnectedMeanwhile && !state.wasReconnecting.current)
			load(state, true);
		else state.awaitingReconnect.current = true;
	});
}

export function useLoadHotkeyBindings(reconnecting: boolean): void {
	const awaitingReconnect = useRef(false);
	const wasReconnecting = useRef(reconnecting);
	const reconnects = useRef(0);
	const state = useRef<LoadState>({
		awaitingReconnect,
		wasReconnecting,
		reconnects,
	}).current;

	useEffect(() => load(state, false), [state]);

	useEffect(() => {
		const reconnected = wasReconnecting.current && !reconnecting;
		wasReconnecting.current = reconnecting;
		if (!reconnected) return;
		reconnects.current += 1;
		if (!awaitingReconnect.current) return;
		awaitingReconnect.current = false;
		load(state, true);
	}, [reconnecting, state]);
}
