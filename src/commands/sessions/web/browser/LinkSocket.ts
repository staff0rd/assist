export type LinkSocket = {
	send: (data: string) => void;
	on(event: "message", listener: (data: unknown) => void): unknown;
	on(event: "close", listener: () => void): unknown;
};
