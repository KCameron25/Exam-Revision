# Exam Revision

A hub of interactive exam revision resources. The home page (`index.html`) shows a tile for each revision area; each area lives in its own folder.

## Revision areas

| Folder | Module | Resource |
|---|---|---|
| `dp6md002-locked-out/` | DP6MD002 Cyber Ethics and Law | *Locked Out?* exam case study flashcards (61 cards, 6 decks) |
| `dp6md002-locked-out-quiz/` | DP6MD002 Cyber Ethics and Law | *Locked Out?* multiple-choice quiz (43 questions, 5 topics) |
| `dp6md002-locked-out-planner/` | DP6MD002 Cyber Ethics and Law | *Locked Out?* answer-planning trainer (6 practice question parts, timed) |

## Add a new revision area

1. Put the new site in its own folder, e.g. `module-code-topic/index.html`.
2. Add a back link to the hub at the top of its page: `<a href="../">← All revision areas</a>`.
3. Add a tile for it in `areas.js` (copy an existing block). Tiles appear in the order listed.

## Publish with GitHub Pages

Settings → Pages → **Deploy from a branch** → `main` / `(root)`. The hub will be at `https://kcameron25.github.io/Exam-Revision/`.

No build step is needed; everything is plain HTML, CSS and JavaScript. Flashcard progress is saved in each student's own browser only.
