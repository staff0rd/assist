import type { SdkShellChunk } from "../../shared/SdkShellRow";

export type InstallProgress = {
	installing: (path?: string) => void;
	output: (stream: SdkShellChunk["stream"], chunk: string) => void;
};
