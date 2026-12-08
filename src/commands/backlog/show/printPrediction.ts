import chalk from "chalk";
import { itemPrediction } from "../itemPrediction";
import type { BacklogItem } from "../types";

export function printPrediction(item: BacklogItem): void {
	const prediction = itemPrediction(item.comments);
	if (!prediction) return;
	console.log(`${chalk.bold(`${prediction.label}:`)} ${prediction.text}`);
	console.log();
}
