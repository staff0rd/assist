import { createContext, useContext } from "react";
import type { NewSessionSettings } from "../../shared/newSessionSettingsSchema";

export type KeepNewSessionSettings = (
	sessionId: string,
	requestId: string,
	settings: NewSessionSettings,
) => void;

export const KeepNewSessionSettingsContext =
	createContext<KeepNewSessionSettings>(() => {});

export function useKeepNewSessionSettings(): KeepNewSessionSettings {
	return useContext(KeepNewSessionSettingsContext);
}
