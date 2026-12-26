const attribute = "data-assist-docs-view";
const storageKey = "assist-docs-view";
const result = "result";

export const docsView = {
	/** Runs in the head, so a reload never paints the marks before hiding them. */
	restoreScript: `try { if (sessionStorage.getItem("${storageKey}") === "${result}") document.documentElement.setAttribute("${attribute}", "${result}"); } catch {}`,
	isResult: (doc: Document) =>
		doc.documentElement.getAttribute(attribute) === result,
	setResult(doc: Document, isResult: boolean) {
		if (isResult) doc.documentElement.setAttribute(attribute, result);
		else doc.documentElement.removeAttribute(attribute);
		try {
			const storage = doc.defaultView?.sessionStorage;
			if (isResult) storage?.setItem(storageKey, result);
			else storage?.removeItem(storageKey);
		} catch {}
	},
};
