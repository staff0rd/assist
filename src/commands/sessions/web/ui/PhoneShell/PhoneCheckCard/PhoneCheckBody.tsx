import Box from "@mui/material/Box";
import type { AskCheckInput } from "../../../../shared/askCheckInputSchema";
import { BeforeChips } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/BeforeChips";
import { CheckStep } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/CheckStep";
import { Label } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/Label";
import { WhatChanged } from "../../App/SessionContent/PrPreviewSlideInPane/CheckPane/WhatChanged";
import { PhoneCardHead, type PhoneCardHeadProps } from "../PhoneCardHead";
import { PhoneCheckEyebrow } from "./PhoneCheckEyebrow";

export function PhoneCheckBody({
	check,
	phase,
	head,
}: {
	check: AskCheckInput;
	phase: string | undefined;
	head: PhoneCardHeadProps;
}) {
	const before = check.before ?? [];
	return (
		<>
			<PhoneCardHead {...head}>
				<PhoneCheckEyebrow phase={phase} />
			</PhoneCardHead>
			<Box sx={{ fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}>
				{check.title}
			</Box>
			{before.length > 0 && (
				<Box>
					<BeforeChips items={before} />
				</Box>
			)}
			<Box>
				<Label>Steps</Label>
				<Box
					component="ol"
					sx={{ m: 0, pl: 2.5, display: "grid", gap: 0.75, fontSize: 15 }}
				>
					{check.steps.map((step) => (
						<li key={step}>
							<CheckStep text={step} />
						</li>
					))}
				</Box>
			</Box>
			{check.changed && <WhatChanged changed={check.changed} />}
		</>
	);
}
