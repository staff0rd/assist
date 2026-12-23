import { mkdirSync, writeFileSync } from "node:fs";
import { loadConfig } from "../../shared/loadConfig";
import { recordSlackApproval } from "../slack/recordSlackApproval";
import { resolveSlackChannelId } from "../slack/resolveSlackChannelId";
import { reviewProposedSlackMessage } from "../slack/reviewProposedSlackMessage";
import { slackChannelLabel } from "../slack/slackChannelLabel";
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
	{ channel, channelId }: { channel: string; channelId: string },
	pr: PrLink,
	body: string,
): Promise<void> {
	const { dir, bodyPath } = slackWorkingFile(`${pr.repo}-${pr.number}`);
	mkdirSync(dir, { recursive: true });
	writeFileSync(bodyPath, `${body}\n`);
	await reviewProposedSlackMessage(
		{ channel, channelId },
		body,
		bodyPath,
		`preview the revision with: assist slack post '${channel}' --channel-id ${channelId} --body - < '${bodyPath}'`,
	);
}

export async function prsAnnounce(
	number: string,
	options: { channelId?: string } = {},
): Promise<void> {
	const channel = announceChannel();
	const channelId = resolveSlackChannelId({ channel, ...options });
	const pr = readPr(number);
	const body = announcement(pr);
	if (!announceChoices.take(pr))
		await preview({ channel, channelId }, pr, body);
	recordSlackApproval([{ text: body, channelId, alsoToChannel: false }]);
	console.log(
		`Approved for ${slackChannelLabel(channel, channelId)}. Post this message verbatim:`,
	);
	console.log(body);
}
