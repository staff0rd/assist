import type { SharedRule } from "../../../shared/types";

export type SharedRuleChange =
	| { before?: undefined; after: SharedRule }
	| { before: SharedRule; after?: SharedRule };
