import type { Placement } from "./types";

export function logPlacement(
	{ moves, restores, close }: Placement,
	refused: string[],
	tookMs: number,
): void {
	for (const hwnd of refused)
		console.log(
			hwnd === close
				? `browser link: the ended session's window ${hwnd} did not close`
				: `browser link: Windows refused to place window ${hwnd}`,
		);
	if (close && !refused.includes(close))
		console.log(`browser link: closed the ended session's window ${close}`);
	console.log(
		`browser link: placed ${moves.length} and restored ${restores.length} windows in ${tookMs}ms`,
	);
}
