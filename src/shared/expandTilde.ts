import { homedir } from "node:os";
import { join } from "node:path";

export function expandTilde(value: string): string {
	return value.startsWith("~/") ? join(homedir(), value.slice(2)) : value;
}
