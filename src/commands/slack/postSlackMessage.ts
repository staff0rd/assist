import { previewSlackMessage } from "./previewSlackMessage";
import { previewSlackThreadParts } from "./previewSlackThreadParts";
import {
	type PostSlackMessageOptions,
	slackOptionConflict,
} from "./slackOptionConflict";
import { slackPostChannel, slackPostTarget } from "./slackPostTarget";

const USAGE =
	"Usage: assist slack post [channel] [--channel-id <id>] [--thread <ts-or-permalink> [--also-to-channel]] --body <body|-> | --parts <file>...";

export async function postSlackMessage(
	channelArg: string | undefined,
	options: PostSlackMessageOptions,
): Promise<void> {
	const channel = slackPostChannel(channelArg, options);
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

	if (partFiles.length === 0 && !body) {
		console.error(USAGE);
		process.exit(1);
	}

	const target = slackPostTarget(channel, options);
	if (body) await previewSlackMessage({ ...target, body });
	else await previewSlackThreadParts({ ...target, partFiles });
}
