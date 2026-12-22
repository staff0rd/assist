import type { PrPreviewChain } from "../../../../../../PrPreviewChain";
import { AlsoToChannelToggle } from "./AlsoToChannelToggle";
import { PrPreviewChainToggles } from "./PrPreviewChainToggles";

export type PreviewTogglesProps = {
	chain?: PrPreviewChain | undefined;
	newPr: boolean;
	onChainChange: (chain: PrPreviewChain) => void;
	alsoToChannel?: boolean | undefined;
	onAlsoToChannelChange: (alsoToChannel: boolean) => void;
};

export function PreviewToggles({
	chain,
	newPr,
	onChainChange,
	alsoToChannel,
	onAlsoToChannelChange,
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
		</>
	);
}
