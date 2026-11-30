import { useState } from "react";
import { postRefineRequest } from "./postRefineRequest";

export function useRefineRequest(node: string | undefined) {
	const [pushing, setPushing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const request = async <T>(path: string, payload: unknown) => {
		setPushing(true);
		setError(null);
		const response = await postRefineRequest<T>(path, payload, node);
		setPushing(false);
		if (!response.ok) setError(response.error);
		return response.ok ? response.data : null;
	};

	return { pushing, error, setError, request };
}

export type RefineRequest = ReturnType<typeof useRefineRequest>;
