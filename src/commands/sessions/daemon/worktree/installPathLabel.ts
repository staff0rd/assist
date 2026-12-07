import { normalize } from "node:path";

export function installPathLabel(rel: string): string {
	return normalize(rel) === "." ? "the repo root" : rel;
}
