import { splitNodeSessionId } from "../../../../../../../daemon/links/splitNodeSessionId";
import type { PrPaneOptions } from "../PrPaneOptions";
import { decidedSettings } from "./useNewSessionSettings/decidedSettings";
import { useBranchCheck } from "./useNewSessionSettings/useBranchCheck";
import { useKeptSettings } from "./useNewSessionSettings/useKeptSettings";
import { useNewSessionHarness } from "./useNewSessionSettings/useNewSessionHarness";
import { useNewSessionNode } from "./useNewSessionSettings/useNewSessionNode";
import { withStartOn } from "./useNewSessionSettings/withStartOn";

export function useNewSessionSettings(
	options: Pick<PrPaneOptions, "newSession" | "requestId" | "sessionId">,
	onDecision: PrPaneOptions["onDecision"],
) {
	const { newSession, sessionId } = options;
	const { settings, setNewSessionSettings, change } = useKeptSettings(options);
	const configurable = settings && newSession;

	const node = useNewSessionNode(
		configurable,
		sessionId,
		settings?.startOn,
		(startOn) => change((current) => withStartOn(current, startOn)),
	);
	const branchCheck = useBranchCheck(
		newSession?.branch?.name,
		node?.startOn,
		settings?.startOn,
	);
	const newSessionHarness = useNewSessionHarness(
		configurable,
		node?.selected ?? splitNodeSessionId(sessionId ?? "")?.node,
		settings?.harness,
		(harness) => change((current) => ({ ...current, harness })),
	);

	const decideWithSettings: PrPaneOptions["onDecision"] = (decision, details) =>
		onDecision(decision, {
			...details,
			...(settings && {
				newSession: decidedSettings(
					decision,
					settings,
					node?.startOn,
					newSessionHarness?.selected,
				),
			}),
		});

	return {
		newSessionSettings: settings,
		setNewSessionSettings,
		newSessionNode: node && { ...node, branchCheck },
		newSessionHarness,
		decideWithSettings,
	};
}
