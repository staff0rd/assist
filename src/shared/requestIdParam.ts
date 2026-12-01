// why: a query param rather than a header — a custom header would force a CORS
// preflight from the iOS app's capacitor:// origin, adding the very round trip
// the timing is meant to measure.
export const requestIdParam = "rid";
