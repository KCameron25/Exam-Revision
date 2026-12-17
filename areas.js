/*
  Exam Revision hub: the list of revision areas shown as tiles on the home page.
  To add a new area, put its site in its own folder in this repo, then copy one
  { ... } block below and change it. Tiles appear in the order listed.

    href     : folder of the revision site (ending in /)
    code     : module code shown on the tile
    title    : main tile heading
    subtitle : one line under the heading
    type     : what kind of resource it is
    exam     : exam date or assessment note
    colour   : accent bar colour
*/

const AREAS = [
  {
    href: "dp6md002-locked-out/",
    code: "DP6MD002",
    title: "Locked Out? Flashcards",
    subtitle: "Cyber Ethics and Law · encryption, lawful access and the right to privacy",
    type: "Flashcards · 61 cards in 6 decks",
    exam: "Exam: Thu 14 Jan 2027",
    colour: "#ff6b8b"
  },
  {
    href: "dp6md002-locked-out-quiz/",
    code: "DP6MD002",
    title: "Locked Out? Quiz",
    subtitle: "Cyber Ethics and Law · test yourself with instant feedback",
    type: "Multiple-choice quiz · 43 questions across 5 topics",
    exam: "Exam: Thu 14 Jan 2027",
    colour: "#3ddc97"
  },
  {
    href: "dp6md002-locked-out-planner/",
    code: "DP6MD002",
    title: "Locked Out? Answer Planner",
    subtitle: "Cyber Ethics and Law · plan exam answers against the clock",
    type: "Planning trainer · 6 practice question parts",
    exam: "Exam: Thu 14 Jan 2027",
    colour: "#9d8cff"
  }
];
