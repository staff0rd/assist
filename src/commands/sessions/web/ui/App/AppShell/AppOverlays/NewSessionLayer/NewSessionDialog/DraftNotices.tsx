import { useNodeSelectionContext } from "../../../../../useNodeSelectionContext";
import { HarnessNotice } from "../HarnessNotice";
import type { NewSessionDraft } from "../useNewSessionDraft";
import { CloneNotice } from "./CloneNotice";
import type { useDraftHarness } from "./useDraftHarness";
import type { DraftTarget } from "./useDraftRepos";

export function DraftNotices({
	draft,
	target,
	harness,
}: {
	draft: NewSessionDraft;
	target: DraftTarget;
	harness: Pick<ReturnType<typeof useDraftHarness>, "harness" | "missing">;
}) {
	const { nodes } = useNodeSelectionContext();
	const node = draft.node ?? nodes?.local;
	return (
		<>
			<HarnessNotice
				missing={harness.missing}
				selected={harness.harness}
				node={node}
			/>
			<CloneNotice
				target={target}
				cwd={draft.cwd}
				node={node}
				pinned={!!draft.pin}
			/>
		</>
	);
}
