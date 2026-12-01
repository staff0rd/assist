import type { BrowserTab } from "./pickTargetTab";

type Listener<T> = { addListener: (listener: (value: T) => void) => void };

type SettlingTab = { url?: string; status?: string };

type UserScriptInjectionResult = { result?: unknown; error?: string };

export type UserScriptsApi = {
	execute?: (injection: {
		js: { code: string }[];
		target: { tabId: number };
		injectImmediately?: boolean;
	}) => Promise<UserScriptInjectionResult[]>;
};

type BrowserApi = {
	runtime: {
		getManifest: () => { version: string };
		getURL: (path: string) => string;
		openOptionsPage?: () => Promise<void>;
		reload?: () => void;
		onUpdateAvailable?: Listener<unknown>;
	};
	tabs: {
		query: (filter: Record<string, unknown>) => Promise<BrowserTab[]>;
		sendMessage: (tabId: number, message: unknown) => Promise<unknown>;
		get?: (tabId: number) => Promise<SettlingTab>;
		update?: (tabId: number, props: { url: string }) => Promise<unknown>;
		goBack?: (tabId: number) => Promise<void>;
		goForward?: (tabId: number) => Promise<void>;
	};
	windows?: {
		getLastFocused: () => Promise<{ id?: number }>;
		create: (data: {
			url: string;
			type: "popup";
			width: number;
			height: number;
		}) => Promise<{ id?: number }>;
		remove: (windowId: number) => Promise<void>;
		onRemoved: Listener<number>;
	};
	alarms?: {
		create: (name: string, info: { periodInMinutes: number }) => void;
		onAlarm: Listener<{ name: string }>;
	};
	storage?: { onChanged: Listener<Record<string, unknown>> };
	permissions?: {
		contains: (permissions: { permissions: string[] }) => Promise<boolean>;
		getAll: () => Promise<{ origins?: string[] }>;
	};
	scripting?: {
		executeScript: (injection: {
			target: { tabId: number };
			files: string[];
		}) => Promise<unknown>;
	};
	userScripts?: UserScriptsApi;
};

export function browserApi(): BrowserApi | undefined {
	const api = (globalThis as { browser?: Partial<BrowserApi> }).browser;
	return api?.runtime && api.tabs ? (api as BrowserApi) : undefined;
}
