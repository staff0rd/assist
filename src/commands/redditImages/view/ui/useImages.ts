import { useEffect, useState } from "react";
import type { ViewerImage } from "../types";

type Loaded =
	| { state: "loading" }
	| { state: "loaded"; images: ViewerImage[] }
	| { state: "failed"; reason?: string };

async function loadImages(): Promise<Loaded> {
	const response = await fetch("/api/images");
	const body = await response.json();
	return response.ok
		? { state: "loaded", images: body }
		: { state: "failed", reason: body.error };
}

/** The stored images; `reason` is set when the viewer answered but could not read them. */
export function useImages(): Loaded {
	const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
	useEffect(() => {
		loadImages().then(setLoaded, () => setLoaded({ state: "failed" }));
	}, []);
	return loaded;
}
