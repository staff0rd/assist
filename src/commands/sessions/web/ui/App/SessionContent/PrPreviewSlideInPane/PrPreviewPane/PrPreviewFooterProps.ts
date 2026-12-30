import type { ScopedRule } from "../../../../../../../rules/types";
import type { NewSessionSettings } from "../../../../../../shared/newSessionSettingsSchema";
import type { PrPreviewComment } from "../../../../../../shared/SessionInfoBase";
import type { PendingComment } from "../../../PendingComment";
import type { PrPreviewChain } from "../../../../PrPreviewChain";
import type { LocalComment } from "./usePrComments";
import type { NewSessionHarness } from "./usePrPane/useNewSessionSettings/useNewSessionHarness";
import type { NewSessionNode } from "./usePrPane/useNewSessionSettings/useNewSessionNode";
import type { Autostart } from "./usePrPane/usePrDecision/autostartFields";

export type PrPreviewFooterProps = {
	comments: LocalComment[];
	commentColors: string[];
	pending: PendingComment | null;
	cwd?: string | undefined;
	unavailable?: string | undefined;
	onAdd: (note: string) => void;
	onQueue: (note: string) => void;
	onCite?: ((rule: ScopedRule) => void) | undefined;
	onAddRule?: ((note: string) => void) | undefined;
	onRemove: (id: number) => void;
	onCancel: () => void;
	onCollapse: () => void;
	onDecision: (
		decision: "approve" | "reject",
		comments: PrPreviewComment[],
		autostart?: Autostart,
		startYolo?: boolean,
	) => void;
	chain?: PrPreviewChain | undefined;
	alsoToChannel?: boolean | undefined;
	onAlsoToChannelChange: (alsoToChannel: boolean) => void;
	newSessionSettings?: NewSessionSettings | undefined;
	onNewSessionSettingsChange: (settings: NewSessionSettings) => void;
	newSessionNode?: NewSessionNode | undefined;
	newSessionHarness?: NewSessionHarness | undefined;
	editable: boolean;
	newPr: boolean;
	approveText: string;
	canStart: boolean;
	startOrigin?: string | undefined;
	onChainChange: (chain: PrPreviewChain) => void;
};
