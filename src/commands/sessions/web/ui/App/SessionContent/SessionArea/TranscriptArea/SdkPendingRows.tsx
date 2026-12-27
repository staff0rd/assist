import { parseBrowserResult } from "../../../../../../shared/parseBrowserResult";
import { splitShellBlocks } from "../../../../../../shared/splitShellBlocks";
import { unseenPendingTexts } from "../../../../../../shared/unseenPendingTexts";
import type { SessionInfo, Transcript } from "../../../../types";
import { SentShellRow } from "./SentShellRow";
import { BrowserResultRow } from "./TranscriptPane/TranscriptRow/BrowserResultRow";
import { TextRow } from "./TranscriptPane/TranscriptRow/TextRow";

function PendingText({ text }: { text: string }) {
	const result = parseBrowserResult(text);
	return result ? (
		<BrowserResultRow result={result} term="" standalone />
	) : (
		<TextRow role="user" text={text} term="" />
	);
}

function PendingRow({ text }: { text: string }) {
	const split = splitShellBlocks(text);
	if (!split) return <PendingText text={text} />;
	return (
		<>
			{split.shells.map((block, i) => (
				<SentShellRow key={`${i}:${block.command}`} {...block} />
			))}
			{split.text && <PendingText text={split.text} />}
		</>
	);
}

export function SdkPendingRows({
	session,
	transcript,
}: {
	session: SessionInfo;
	transcript?: Transcript | null;
}) {
	const pending = unseenPendingTexts(
		session.sdkPending,
		transcript?.sessionId === session.id ? transcript.messages : [],
	);
	return pending.map((text, i) => (
		<PendingRow key={`${i}:${text}`} text={text} />
	));
}
