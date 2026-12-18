import { constants } from "node:os";
import { releaseLock } from "./acquireLock";

const signals = ["SIGTERM", "SIGHUP", "SIGINT"] as const;

export function releaseLockOnSignal(itemId: number): () => void {
	const onSignal = (signal: NodeJS.Signals) => {
		releaseLock(itemId);
		process.exit(128 + constants.signals[signal]);
	};
	for (const signal of signals) process.on(signal, onSignal);
	return () => {
		for (const signal of signals) process.off(signal, onSignal);
	};
}
