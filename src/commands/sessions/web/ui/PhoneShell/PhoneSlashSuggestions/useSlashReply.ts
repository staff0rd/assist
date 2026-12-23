import type { SlashCommand } from "../../../slashCommands/readSlashCommands";
import { useAppendQueuedToDraft } from "../../App/SessionContent/SessionArea/SdkComposer/useAppendQueuedToDraft";
import { useSlashSuggestions } from "../../slashSuggestions/useSlashSuggestions";
import { usePersistedPrompt } from "../../usePersistedPrompt";

export function useSlashReply(
	commands: SlashCommand[],
	draftSessionId: string,
) {
	const [text, setText] = usePersistedPrompt(`phone-reply:${draftSessionId}`);
	const slash = useSlashSuggestions(commands, text, setText);
	useAppendQueuedToDraft(draftSessionId, setText, slash.inputRef);
	return {
		text,
		inputRef: slash.inputRef,
		suggestions: slash.suggestions,
		edit: slash.edit,
		trackCursor: slash.trackCursor,
		pick: slash.pick,
		clear: () => setText(""),
		fill: (value: string) => {
			setText(value);
			slash.inputRef.current?.focus();
		},
	};
}
