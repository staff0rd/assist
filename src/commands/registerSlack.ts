import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { internalCommand } from "../shared/internalCommand";
import { parseSlackChannelId } from "./slack/parseSlackChannelId";
import {
	parseSlackThreadRef,
	type SlackThreadRef,
} from "./slack/parseSlackThreadRef";
import { slackConfigHelp } from "./slack/slackConfigHelp";

export function registerSlack(program: Command): void {
	const slackCommand = program.command("slack").description("Slack utilities");

	const postCommand = slackCommand
		.command("post [channel]")
		.description(
			"Preview a markdown message, or a thread of them with --parts, bound for a Slack channel (body of - reads it from stdin)",
		)
		.option("--body <body>", "Message body (- reads it from stdin)")
		.option(
			"--parts <files...>",
			"Files holding the messages of one thread, in thread order (not with --body)",
		)
		.option(
			"--channel-id <id>",
			"The channel's Slack id, needed unless [channel] is an id or --thread is a permalink",
			parseSlackChannelId,
		)
		.option(
			"--thread <ts-or-permalink>",
			"Reply in this thread: a message ts (1712345678.123456) or a Slack archives permalink",
			parseSlackThreadRef,
		)
		.option(
			"--also-to-channel",
			"Propose sending the thread reply to the channel too (needs --thread; with --parts, sets where every part starts)",
		)
		.addHelpText(
			"after",
			"\nThe command does not post: Slack is reachable only over MCP, so it previews the message and hands the approved body back for /slack-post to send.\nThe channel's id comes from --channel-id, a [channel] that is an id, or a --thread permalink. Without one, or when they disagree, the command exits before any preview opens. The preview title shows the id beside the name, and in an assist web session the approval covers one send of that text to that channel id, thread and also-send-to-channel choice.\nIn an assist web session the body is previewed for approve/reject first (with inline comments). On approval the body is written to a working file under ~/.assist/slack/ and its path printed on the last line, preceded by the resolved thread_ts when --thread was given. A --thread reply's preview has an 'Also send to channel' checkbox, ticked to start with only when --also-to-channel is given, and its final value prints first on approval as 'Also send to channel: yes (reply_broadcast true).' or 'no (reply_broadcast false).'. --also-to-channel without --thread is an error before any preview opens. On rejection nothing is handed back: the command exits non-zero with the reason and any inline comments, leaving the previewed markdown in the working file to revise in place.\n--parts takes the files holding one thread's messages in thread order, each getting its own working file (channel-1.md, channel-2.md, …) and its own preview pane titled with its position in the batch (2/3). The panes pop in sequence and no path is printed until every part is approved, at which point each path prints prefixed with its position (1/3) under a line naming the target, followed by how to thread them: without --thread part 1 opens the thread and the rest carry the thread_ts it returns, with --thread every part is a reply under the resolved thread_ts, and has its own 'Also send to channel' checkbox whose final value prints after its path. The first rejection halts the batch and exits non-zero naming that part's position, reason, inline comments and working file, with no path handed back; parts approved before it are remembered, so re-running the batch skips each one whose body is unchanged, keeping its also-send-to-channel choice whatever --also-to-channel says, and resumes at the first unapproved or changed part. A missing or empty part file, or --parts with --body, is an error before any pane opens.\nOutside a web session there is no preview: the body passes straight through and --also-to-channel is taken as given.\nslack_send_message accepts standard markdown as it is — bold, italic, code, blockquotes, lists, links, code blocks, tables and headers — capped at 5000 characters.",
		)
		.action(
			async (
				channel: string | undefined,
				options: {
					body?: string;
					parts?: string[];
					channelId?: string;
					thread?: SlackThreadRef;
					alsoToChannel?: boolean;
				},
			) => {
				const { readBodyArgument } = await import("./prs/readBodyArgument");
				const { postSlackMessage } = await import("./slack/postSlackMessage");
				await postSlackMessage(channel, {
					...options,
					body: options.body ? await readBodyArgument(options.body) : undefined,
				});
			},
		);

	internalCommand(postCommand, "/slack-post");
	configHelp(postCommand, slackConfigHelp);
}
