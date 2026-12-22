import type { AdviceSection } from "./AdviceSection";

type AdvicePayloadSection = Omit<AdviceSection, "text"> & {
	start: number;
	chars: number;
};

export type AdvicePayload = {
	markdown: string;
	chars: number;
	omitted?: number;
	sections: AdvicePayloadSection[];
	server?: string;
	scopes: { id: string; chars: number }[];
};
