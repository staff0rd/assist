const threeLineNarrative = [
	"**As a** reader (or the librarian helping me) looking at a saved list later",
	"**I want** to see the search it was built from",
	"**So that** I remember what it was for and can judge whether it still fits.",
	"",
	"## Notes",
	"",
	"- Future — not in this release. Stays in the backlog.",
	"- Needs a decision on storing provenance: today nothing links a saved list to its search. Decided 13 Aug: name-only for the first release.",
	"",
	"## Acceptance Criteria",
	"",
	"Draft, for future refinement:",
	"",
	"- [ ] **Given** a list that was created from a search, **When** I open it, **Then** I can view the search that built it.",
	"- [ ] **Given** I am naming a new list, **When** the search is known, **Then** a sensible name is suggested, which I can change.",
	"",
].join("\n");

const repeatedOnes = [
	"A librarian sends a reader a pre-written reminder with one tap.",
	"",
	"## Notes",
	"- Prototype: overdue reminder only.",
	"- Copy is supplied by the front desk.",
	"",
	"## Acceptance Criteria",
	"1. A librarian sees a remind button on a reader with an overdue book",
	"1. Tapping it sends the reader a message with the due date",
].join("\n");

const indentedHeading = [
	"Receipts (PDF and Word) are always A4. Some regions use Letter paper.",
	"",
	"  ## Acceptance Criteria",
	"  - [x] **Given** a Letter locale, **When** I export a receipt, **Then** it's on Letter (8.5 × 11 in).",
	"  - [x] **Given** any other locale (e.g. Australia), **When** I export, **Then** it's still A4.",
	"  - [x] Staff downloads follow the same rule.",
].join("\n");

const givenWhenThen = [
	"## Why",
	"",
	"Staff watch the queue instead of receiving alerts. A new urgent request must stand out.",
	"",
	"## What",
	"",
	"A new urgent request is highlighted for staff watching the queue.",
	"",
	"## Acceptance criteria",
	"",
	"1. Given a staff member with the queue open,",
	"   When a new urgent request arrives,",
	"   Then it is highlighted in the queue.",
	"",
	"## Notes",
	"",
	"- A sound on arrival is optional.",
	"",
	"## Refs",
	"",
	"- Follow-up email, question 11: [design](https://www.figma.com/design/abc123/Queue?node-id=1-2)",
	"",
	"_Source: split from #612, 24 November 2026._",
	"",
	"",
].join("\n");

const inlineNarrativeWithTrailer = [
	"**As a** reader, **I want** to see my progress and be recognised as I go **so that** I stay motivated and know what's next.",
	"",
	"## Acceptance criteria",
	"1. The reader sees their steps, each showing whether it's done.",
	"2. The reader can do steps in any order.",
	'3. Reader-facing wording never says "ready".',
	"",
	"Part of epic #62. Sub-tasks are listed below.",
	"",
].join("\n");

const crlfWithQuestions = [
	"Part of #1200.",
	"",
	"Design: [Figma](https://www.figma.com/design/xyz/Journey)",
	"",
	"## Acceptance criteria",
	"1. The default template matches the journey defined in #1351.",
	"2. Step numbers are unique.",
	"",
	"## Questions",
	"1. Should step numbers become stable IDs that reporting can use? (Refinement 30 Nov 2026)",
	"",
	"",
].join("\r\n");

export const storyBodyFixtures = {
	threeLineNarrative,
	repeatedOnes,
	indentedHeading,
	givenWhenThen,
	inlineNarrativeWithTrailer,
	crlfWithQuestions,
};
