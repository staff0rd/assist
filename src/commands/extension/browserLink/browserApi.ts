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
		getPlatformInfo?: () => Promise<{ os: string }>;
		getBrowserInfo?: () => Promise<{ name: string; version: string }>;
	};
	tabs: {
		query: (filter: Record<string, unknown>) => Promise<BrowserTab[]>;
		sendMessage: (
			tabId: number,
			message: unknown,
			options?: { frameId: number },
		) => Promise<unknown>;
		get?: (tabId: number) => Promise<SettlingTab>;
		update?: (
			tabId: number,
			props: { url: string } | { active: true },
		) => Promise<unknown>;
		create?: (props: {
			url: string;
			windowId?: number;
			cookieStoreId?: string;
		}) => Promise<BrowserTab>;
		remove?: (tabId: number) => Promise<void>;
		captureTab?: (tabId: number, options: { format: "png" }) => Promise<string>;
		goBack?: (tabId: number) => Promise<void>;
		goForward?: (tabId: number) => Promise<void>;
		onActivated?: Listener<unknown>;
		onRemoved?: Listener<number> & {
			removeListener?: (listener: (tabId: number) => void) => void;
		};
		onUpdated?: {
			addListener: (
				listener: (tabId: number, change: { url?: string }) => void,
			) => void;
		};
	};
	windows?: {
		getLastFocused: () => Promise<{ id?: number }>;
		get?: (windowId: number) => Promise<{
			left?: number;
			top?: number;
			width?: number;
			height?: number;
			state?: string;
		}>;
		create: (data: {
			url: string;
			cookieStoreId?: string;
			type?: "popup";
			focused?: boolean;
			width?: number;
			height?: number;
			left?: number;
			top?: number;
		}) => Promise<{ id?: number; tabs?: BrowserTab[] }>;
		remove: (windowId: number) => Promise<void>;
		update?: (
			windowId: number,
			props: { titlePreface: string } | { focused: true },
		) => Promise<unknown>;
		onRemoved: Listener<number>;
		onFocusChanged?: Listener<number>;
	};
	alarms?: {
		create: (name: string, info: { periodInMinutes: number }) => void;
		onAlarm: Listener<{ name: string }>;
	};
	storage?: { onChanged: Listener<Record<string, unknown>> };
	permissions?: {
		contains: (permissions: {
			permissions?: string[];
			origins?: string[];
		}) => Promise<boolean>;
		getAll: () => Promise<{ origins?: string[] }>;
		onRemoved?: Listener<{ origins?: string[] }>;
	};
	scripting?: {
		executeScript: (injection: {
			target: { tabId: number; frameIds?: number[] };
			files?: string[];
			func?: () => unknown;
			injectImmediately?: boolean;
		}) => Promise<{ result?: unknown }[]>;
	};
	userScripts?: UserScriptsApi;
	contextualIdentities?: {
		query: (filter: { name?: string }) => Promise<{ cookieStoreId: string }[]>;
		create: (details: {
			name: string;
			color: string;
			icon: string;
		}) => Promise<{ cookieStoreId: string }>;
		remove: (cookieStoreId: string) => Promise<unknown>;
	};
};

export function browserApi(): BrowserApi | undefined {
	const api = (globalThis as { browser?: Partial<BrowserApi> }).browser;
	return api?.runtime && api.tabs ? (api as BrowserApi) : undefined;
}
