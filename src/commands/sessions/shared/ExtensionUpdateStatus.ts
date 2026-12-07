export type ExtensionUpdateStatus = {
	connected?: string;
	latest?: string;
	updateLink?: string;
	installLink?: string;
	behind: boolean;
	unsigned?: { version: string; signing: "pending" | "failed" };
};
