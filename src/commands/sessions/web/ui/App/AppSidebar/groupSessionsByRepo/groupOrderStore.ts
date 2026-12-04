const STORAGE_KEY = "assist:group-order";
const MAX_KEYS = 200;

let memory: string[] | null = null;
let seenThisPage = new Set<string>();
let previous = new Set<string>();

function load(): string[] {
	if (memory) return memory;
	try {
		const parsed: unknown = JSON.parse(
			localStorage.getItem(STORAGE_KEY) ?? "[]",
		);
		memory = Array.isArray(parsed)
			? parsed.filter((key): key is string => typeof key === "string")
			: [];
	} catch {
		memory = [];
	}
	return memory;
}

function save(order: string[]): void {
	memory = order;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
	} catch {}
}

function trim(order: string[], present: Set<string>): string[] {
	let excess = order.length - MAX_KEYS;
	if (excess <= 0) return order;
	return order.filter((key) => present.has(key) || excess-- <= 0);
}

function isReappearing(key: string): boolean {
	return seenThisPage.has(key) && !previous.has(key);
}

function rank(keys: string[]): Map<string, number> {
	const known = load();
	const present = new Set(keys);
	const moved = keys.filter(
		(key) => !known.includes(key) || isReappearing(key),
	);
	const order =
		moved.length > 0
			? trim(
					[...known.filter((key) => !moved.includes(key)), ...moved],
					present,
				)
			: known;
	if (order !== known) save(order);
	previous = present;
	for (const key of keys) seenThisPage.add(key);
	return new Map(order.map((key, index) => [key, index]));
}

function forgetPage(): void {
	memory = null;
	seenThisPage = new Set();
	previous = new Set();
}

function clear(): void {
	forgetPage();
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {}
}

export const groupOrderStore = { rank, clear, forgetPage };
