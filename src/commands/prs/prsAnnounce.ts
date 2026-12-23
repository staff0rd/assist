import { mkdirSync, writeFileSync } from "node:fs";
import { loadConfig } from "../../shared/loadConfig";
import { recordSlackApproval } from "../slack/recordSlackApproval";
import { reviewProposedSlackMessage } from "../slack/reviewProposedSlackMessage";
import { slackWorkingFile } from "../slack/slackWorkingFile";
import { announceChannel } from "./announceChannel";
import { announceChoices } from "./announceChoices";
import { fetchPrLink, type PrLink } from "./fetchPrLink";

function fail(message: string): never {
	console.error(`Error: ${message}`);
	process.exit(1);
}

function readPr(number: string): PrLink {
	if (!/^[1-9]\d*$/.test(number))
		fail(`\`${number}\` is not a pull request number.`);
	try {
		return fetchPrLink(Number(number));
	} catch (error) {
		fail(
			`could not read PR #${number}: ${error instanceof Error ? error.message : String(error)}`,
		);
	}
}

function announcement({ repo, title, url }: PrLink): string {
	const message = `PR: [${title}](${url})`;
	return loadConfig().prs?.slackPrefix ? `\`${repo}\` ${message}` : message;
}

async function preview(
	channel: string,
	pr: PrLink,
	body: string,
): Promise<void> {
	const { dir, bodyPath } = slackWorkingFile(`${pr.repo}-${pr.number}`);
	mkdirSync(dir, { recursive: true });
	writeFileSync(bodyPath, `${body}\n`);
	await reviewProposedSlackMessage(
		{ channel },
		body,
		bodyPath,
		`preview the revision with: assist slack post '${channel}' --body - < '${bodyPath}'`,
	);
}

export async function prsAnnounce(number: string): Promise<void> {
	const channel = announceChannel();
	const pr = readPr(number);
	const body = announcement(pr);
	if (!announceChoices.take(pr)) await preview(channel, pr, body);
	recordSlackApproval([body]);
	console.log(`Approved for ${channel}. Post this message verbatim:`);
	console.log(body);
}
