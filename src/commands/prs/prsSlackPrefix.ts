import { loadConfig } from "../../shared/loadConfig";

export function prsSlackPrefix(repo: string): void {
	console.log(loadConfig().prs?.slackPrefix ? `\`${repo}\`` : "");
}
