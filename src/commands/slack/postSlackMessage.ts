import { loadConfig } from "../../shared/loadConfig";
import { previewSlackMessage } from "./previewSlackMessage";
import { previewSlackThreadParts } from "./previewSlackThreadParts";
import {
	type PostSlackMessageOptions,
	slackOptionConflict,
} from "./slackOptionConflict";

const USAGE =
	"Usage: assist slack post [channel] [--thread <ts-or-permalink> [--also-to-channel]] --body <body|-> | --parts <file>...";

export async function postSlackMessage(
	channelArg: string | undefined,
	options: PostSlackMessageOptions,
): Promise<void> {
	const channel = (channelArg ?? loadConfig().slack?.channel ?? "").trim();
	const body = options.body?.trim();
	const partFiles = options.parts ?? [];
	if (!channel) {
		console.error(
			'No channel given and slack.channel is not set. Pass one, or set a default with: assist config set slack.channel "#general"',
		);
		console.error(USAGE);
		process.exit(1);
	}
	const conflict = slackOptionConflict(options);
	if (conflict) {
		console.error(conflict);
		console.error(USAGE);
		process.exit(1);
	}

	const { thread } = options;
	const alsoToChannel = options.alsoToChannel === true;
	const target = thread ? `${channel} (thread_ts ${thread.ts})` : channel;

	if (partFiles.length > 0) {
		await previewSlackThreadParts({
			channel,
			thread,
			target,
			partFiles,
			alsoToChannel,
		});
		return;
	}

	if (!body) {
		console.error(USAGE);
		process.exit(1);
	}

	await previewSlackMessage({
		channel,
		thread,
		target,
		body,
		alsoToChannel,
	});
}
