import type { Migration } from "./Migration";

// 1795957200 = 2026-11-30 00:00 AEDT. window_usage_messages was created by the
// same commit that started mixing cache tokens into tokens_down, so every claim
// in it belongs to an affected cycle.
const sql = `
	UPDATE usage_peaks
	SET tokens_up = 0, tokens_down = 0, cache_write_tokens = 0, cache_read_tokens = 0
	WHERE resets_at > 1795957200;
	DELETE FROM window_usage_messages;
`;

export const migration0018ResetMixedInputCycles: Migration = {
	id: 18,
	name: "reset-mixed-input-cycles",
	sql,
};
