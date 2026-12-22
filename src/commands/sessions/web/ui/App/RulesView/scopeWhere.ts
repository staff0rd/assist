import type { RuleScope } from "../../../../../rules/types";

export function scopeWhere(scope: RuleScope): string {
	switch (scope.kind) {
		case "shared":
			return "the repos on each rule, every node";
		case "user-db":
			return "every repo, every node";
		case "user-node":
			return `this node only · ${scope.label ?? "~/.assist.yml"}`;
		case "repo-db":
			return "this repo, every node";
		case "claude-md":
			return scope.dir ? `under ${scope.dir}` : "this repo";
	}
}
