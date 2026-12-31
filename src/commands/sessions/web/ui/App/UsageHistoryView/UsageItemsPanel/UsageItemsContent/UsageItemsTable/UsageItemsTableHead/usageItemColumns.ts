import type { ItemUsageSortField } from "../../../../../../../../../../shared/db/parseItemUsageSort";

export type UsageItemColumn = {
	label: string;
	sort?: ItemUsageSortField;
	numeric?: boolean;
	tooltip?: string;
};

export const usageItemColumns: UsageItemColumn[] = [
	{ label: "Item" },
	{ label: "Status" },
	{ label: "Phases", sort: "phases", numeric: true },
	{
		label: "Active",
		sort: "active",
		numeric: true,
		tooltip:
			"Accumulated active time across the item's phases — not wall clock.",
	},
	{
		label: "Cost",
		sort: "cost",
		numeric: true,
		tooltip:
			"Estimated at API list prices for each model and kind of token. Subscription plans aren't billed this way.",
	},
	{
		label: "Input",
		sort: "input",
		numeric: true,
		tooltip: "Uncached input tokens.",
	},
	{
		label: "Cache write",
		sort: "cacheWrite",
		numeric: true,
		tooltip: "Input tokens written to the prompt cache.",
	},
	{
		label: "Cache read",
		sort: "cacheRead",
		numeric: true,
		tooltip:
			"Input tokens served from the prompt cache, billed at a fraction of the input rate.",
	},
	{
		label: "Output",
		sort: "output",
		numeric: true,
		tooltip: "Output tokens generated.",
	},
	{
		label: "Peak ctx",
		sort: "peakContext",
		numeric: true,
		tooltip: "The highest context-window usage any one phase reached.",
	},
	{
		label: "Last phase",
		sort: "lastPhase",
		numeric: true,
		tooltip: "When the item's most recent phase session started.",
	},
];
