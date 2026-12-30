import { sessionModel } from "../sessionModel";
import type { NewSessionDraft } from "../useNewSessionDraft";
import { useSessionHarness } from "./useSessionHarness";

export function useDraftHarness(draft: NewSessionDraft) {
	const { harness, harnesses, missing } = useSessionHarness(
		draft.node,
		draft.harness,
		draft.mode,
	);
	const model = sessionModel(
		harness,
		draft.pickedModel,
		draft.configuredModel,
		draft.setPickedModel,
	);
	return { harness, harnesses, missing, model };
}
