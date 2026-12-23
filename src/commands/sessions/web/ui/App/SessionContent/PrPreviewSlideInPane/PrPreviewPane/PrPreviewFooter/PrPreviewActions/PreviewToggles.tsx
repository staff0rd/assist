import type { PrPreviewChain } from "../../../../../../PrPreviewChain";
import type { NewSessionSettings } from "../../../../../../../../shared/newSessionSettingsSchema";
import { AlsoToChannelToggle } from "./AlsoToChannelToggle";
import { NewSessionSwitches } from "./PreviewToggles/NewSessionSwitches";
import { PrPreviewChainToggles } from "./PrPreviewChainToggles";

export type PreviewTogglesProps = {
	chain?: PrPreviewChain | undefined;
	newPr: boolean;
	onChainChange: (chain: PrPreviewChain) => void;
	alsoToChannel?: boolean | undefined;
	onAlsoToChannelChange: (alsoToChannel: boolean) => void;
	newSessionSettings?: NewSessionSettings | undefined;
	onNewSessionSettingsChange: (settings: NewSessionSettings) => void;
};

export function PreviewToggles({
	chain,
	newPr,
	onChainChange,
	alsoToChannel,
	onAlsoToChannelChange,
	newSessionSettings,
	onNewSessionSettingsChange,
}: PreviewTogglesProps) {
	return (
		<>
			{chain && (
				<PrPreviewChainToggles
					chain={chain}
					newPr={newPr}
					onChange={onChainChange}
				/>
			)}
			<AlsoToChannelToggle
				alsoToChannel={alsoToChannel}
				onChange={onAlsoToChannelChange}
			/>
			{newSessionSettings && (
				<NewSessionSwitches
					settings={newSessionSettings}
					onChange={onNewSessionSettingsChange}
				/>
			)}
		</>
	);
}
