export type RunServeRequest = {
	fqdn: string;
	port: number;
	tailscalePort: number;
	protocol: "http" | "https";
};
