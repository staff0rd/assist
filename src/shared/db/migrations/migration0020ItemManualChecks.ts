import type { Migration } from "./Migration";

// why: plan_phases.manual_checks is cleared, not dropped, so builds that still
// select it keep working; a later contract migration drops it.
const sql = `
	ALTER TABLE items ADD COLUMN IF NOT EXISTS manual_checks text;

	UPDATE items i
	SET manual_checks = (
		coalesce(i.manual_checks, '[]')::jsonb || c.checks
	)::text
	FROM (
		SELECT p.item_id, jsonb_agg(e.check_text ORDER BY p.idx, e.ord) AS checks
		FROM plan_phases p
		CROSS JOIN LATERAL jsonb_array_elements(p.manual_checks::jsonb)
			WITH ORDINALITY AS e(check_text, ord)
		WHERE p.manual_checks IS NOT NULL
		GROUP BY p.item_id
	) c
	WHERE c.item_id = i.id;

	UPDATE plan_phases SET manual_checks = NULL WHERE manual_checks IS NOT NULL;
`;

export const migration0020ItemManualChecks: Migration = {
	id: 20,
	name: "item-manual-checks",
	sql,
};
