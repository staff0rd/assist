import { useSyncExternalStore } from "react";

type Entry = { seq: number; seen: Set<string>; buried: boolean };

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
let seq = 0;
let version = 0;

function notify() {
	version++;
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/** Records an open panel and returns its stacking order; a token it hasn't
 * seen before (a new preview, say) puts it on top. */
export function stampPanel(key: string, token: string): number {
	const entry = entries.get(key);
	if (!entry) {
		entries.set(key, { seq: ++seq, seen: new Set([token]), buried: false });
		return seq;
	}
	if (!entry.seen.has(token)) {
		entry.seen.add(token);
		entry.seq = ++seq;
	}
	return entry.seq;
}

export function forgetPanel(key: string) {
	entries.delete(key);
}

export function markBuried(key: string, buried: boolean) {
	const entry = entries.get(key);
	if (entry) entry.buried = buried;
}

export function isPanelBuried(key: string): boolean {
	return entries.get(key)?.buried ?? false;
}

export function raisePanel(key: string) {
	const entry = entries.get(key);
	if (!entry?.buried) return;
	entry.seq = ++seq;
	notify();
}

export function usePanelStackVersion(): number {
	return useSyncExternalStore(
		subscribe,
		() => version,
		() => 0,
	);
}
