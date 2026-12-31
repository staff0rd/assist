import type { RunConfig } from "../../shared/types";
import { splitCommand } from "./splitCommand";

type RunEntryOptions = Pick<
	RunConfig,
	| "cwd"
	| "server"
	| "port"
	| "protocol"
	| "path"
	| "tailscale"
	| "env"
	| "pre"
	| "filter"
	| "quiet"
	| "params"
>;

export function buildRunEntry(
	name: string,
	command: string,
	args: string[],
	options?: RunEntryOptions,
): RunConfig {
	const split = splitCommand(command, args);
	const entry: RunConfig = { name, command: split.command };
	if (split.args.length > 0) entry.args = split.args;
	if (options?.cwd) entry.cwd = options.cwd;
	if (options?.server !== undefined) entry.server = options.server;
	if (options?.port !== undefined) entry.port = options.port;
	if (options?.protocol) entry.protocol = options.protocol;
	if (options?.path) entry.path = options.path;
	if (options?.tailscale) entry.tailscale = options.tailscale;
	if (options?.env) entry.env = options.env;
	if (options?.pre) entry.pre = options.pre;
	if (options?.filter) entry.filter = options.filter;
	if (options?.quiet) entry.quiet = true;
	if (options?.params) entry.params = options.params;
	return entry;
}
