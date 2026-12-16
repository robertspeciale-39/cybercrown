# The Cyber Crown

A pixel-art, D&D-style single-player RPG that helps Cybersecurity 1 students study for the midterm.
Students create a hero, travel the realm of Eldmoor, answer midterm questions to lift the Blight from each town,
defeat the Hollow King, and print a certificate with a personal study report.

## Run it
```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/ (Vercel picks this up automatically)
```

## Edit the questions
All questions live in `src/questions.js`. Each one has a `topic`, a `type`, the `prompt`, `choices`, the `answer`,
and an `explain` line shown after students answer.

| type | answer format |
|---|---|
| `mc` | index of the correct choice (0 = first) |
| `multi` | array of correct indices |
| `order` | list the choices in the correct order; the game shuffles them |
| `typed` | array of accepted words (not case-sensitive) |

Questions marked `core: true` come from the original Cybersecurity 1 Mixed Review Quiz and are drawn first.

## How the game flows
- Start in **Thornhollow**. Cleansing a town opens the roads to its neighbors on the map (`ROADS` in `src/towns.js`).
- Every quest step (Guild test, quest giver, and both ritual runes) only succeeds with a **correct** answer. A wrong answer costs HP, shows the explanation, and the student tries again with a different question.
- The **Hollow Citadel** (boss) opens only after all 8 towns are cleansed. The Town and Boss scenes also check this themselves.
- Town looks, people and dialogue live in `src/towns.js`.

## Notes
- No accounts and no data leave the browser. Progress autosaves to localStorage.
- All pixel art and sound effects are generated in code. Fonts: Pixelify Sans and Jacquard 12 (SIL OFL). Engine: Phaser 3 (MIT).
