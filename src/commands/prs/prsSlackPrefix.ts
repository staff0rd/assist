import { loadConfig } from "../../shared/loadConfig";

export function prsSlackPrefix(repo: string): void {
	const prefix = loadConfig().prs?.slackPrefix?.trim() ?? "";
	console.log(prefix.replaceAll("{repo}", repo));
}
