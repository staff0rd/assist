(() => {
	const field = document.querySelector("textarea[aria-label='Criterion 2']");
	const quote = "from then on";
	const start = field.value.indexOf(quote);
	field.focus();
	field.setSelectionRange(start, start + quote.length);
	const rect = field.getBoundingClientRect();
	field.dispatchEvent(
		new MouseEvent("mouseup", {
			bubbles: true,
			clientX: rect.x + rect.width / 2,
			clientY: rect.bottom - 4,
		}),
	);
})();
