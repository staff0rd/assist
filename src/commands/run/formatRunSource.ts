import type { RunEntrySource } from "./RunEntrySource";

export function formatRunSource(source: RunEntrySource): string {
	switch (source.kind) {
		case "global":
			return `global (${source.path})`;
		case "user":
			return "user (shared db)";
		case "repo":
			return source.from === "db"
				? "repo override (shared db)"
				: "repo override (~/.assist.yml repos)";
		case "project":
			return `project (${source.path})`;
	}
}
