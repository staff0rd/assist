import type { AdviceSection } from "./AdviceSection";

type AdvicePayloadSection = Omit<AdviceSection, "text"> & {
	start: number;
	chars: number;
};

export type AdvicePayload = {
	markdown: string;
	chars: number;
	limit: number;
	previewChars: number;
	sections: AdvicePayloadSection[];
	scopes: { id: string; chars: number }[];
};
