import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import { createRoot } from "react-dom/client";
import { Viewer } from "./Viewer";
import "./viewer.css";

export function mountViewer(): void {
	const container = document.querySelector("#app");
	if (container) createRoot(container).render(<Viewer />);
}

mountViewer();
