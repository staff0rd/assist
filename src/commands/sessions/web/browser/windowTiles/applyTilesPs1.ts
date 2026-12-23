import { assistTilesCs } from "./assistTilesCs";
import type { Placement, Rect } from "./types";

const rect = ({ x, y, width, height }: Rect) =>
	`'${x} ${y} ${width} ${height}'`;

const calls = ({ moves, restores, raise, close }: Placement) =>
	[
		...moves.map(
			({ hwnd, to, temporary = false }) =>
				`[AssistTiles]::Move(${hwnd}, ${rect(to)}, $${temporary})`,
		),
		...restores.map(
			({ hwnd, unmaximizedOuter, outer, maximized }) =>
				`[AssistTiles]::Restore(${hwnd}, ${rect(unmaximizedOuter)}, ${rect(outer)}, $${maximized})`,
		),
		...(raise ? [`[AssistTiles]::RaiseWithoutFocus(${raise})`] : []),
		...(close ? [`[AssistTiles]::Close(${close})`] : []),
	].join("\n");

export const applyTilesPs1 = (placement: Placement) => `
$ProgressPreference = 'SilentlyContinue'
Add-Type @"
${assistTilesCs}
"@
${calls(placement)}
`;
