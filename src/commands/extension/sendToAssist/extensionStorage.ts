type StorageArea = {
	get: (key: string) => Promise<Record<string, unknown>>;
	set: (items: Record<string, unknown>) => Promise<void>;
};

type ExtensionGlobal = {
	browser?: { storage?: { local?: StorageArea; session?: StorageArea } };
};

export function extensionStorage(
	area: "local" | "session" = "local",
): StorageArea | undefined {
	return (globalThis as ExtensionGlobal).browser?.storage?.[area];
}
