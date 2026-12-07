import type { HarnessKind } from "../../../../../../../../shared/harnesses";
import type { NewSessionMode } from "./newSessionModes";
import type { ModelPick } from "./sessionModel";
import type { PinnedNode } from "../../../../pinnedNodeState";
import { useNodeSelectionContext } from "../../../../useNodeSelectionContext";
import { useDraftNode } from "./useNewSessionDraft/useDraftNode";
import { useRepoSelectionContext } from "../../../../useRepoSelectionContext";
import {
	type LoadedDefaultMode,
	useDefaultNewSessionMode,
} from "./useNewSessionDraft/useDefaultNewSessionMode";
import { draftModeFields } from "./useNewSessionDraft/draftModeFields";
import { type DraftFocus, useDraftState } from "./useDraftState";

export type NewSessionDraft = {
	prompt: string;
	cwd: string;
	mode: NewSessionMode;
	modePending: boolean;
	modeError: string | undefined;
	retryMode: (() => void) | undefined;
	harness: HarnessKind;
	pickedModel: ModelPick | undefined;
	configuredModel: ModelPick | undefined;
	node: string | undefined;
	pin: PinnedNode | undefined;
	focus: DraftFocus;
	setPrompt: (prompt: string) => void;
	setNode: (node: string) => void;
	setCwd: (cwd: string) => void;
	setMode: (mode: NewSessionMode) => void;
	setHarness: (harness: HarnessKind) => void;
	setPickedModel: (pick: ModelPick) => void;
	setFocus: (focus: DraftFocus) => void;
	clear: () => void;
};

export function useNewSessionDraft(
	opens: number,
	useDefaultMode: (
		cwd: string,
		opens: number,
		node?: string,
	) => LoadedDefaultMode | null = useDefaultNewSessionMode,
): NewSessionDraft | null {
	const { selectedCwd } = useRepoSelectionContext();
	const { select } = useNodeSelectionContext();
	const state = useDraftState();
	const cwd = state.cwd ?? selectedCwd;
	const { pin, node, defaultsNode } = useDraftNode(cwd);
	const defaultMode = useDefaultMode(cwd, opens, defaultsNode);

	if (!defaultMode) return null;
	return {
		...state,
		cwd,
		...draftModeFields(state, defaultMode),
		node,
		pin,
		setNode: select,
	};
}
