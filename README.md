# BG27 Tile Shift

A rummy tile game for the browser: you against three computer players (Fox, Owl and Panda).

- 106 tiles: 1–13 in four colours (red, blue, green, purple), two of each, plus two jokers. Everyone starts with 14.
- **Run:** 3 or more numbers in a row in one colour. **Set:** 3 or 4 of one number, all different colours.
- **Open** with groups worth 30+ points, all from your own rack. After that you can rearrange anything on the table
  (split, join, borrow tiles) as long as every group is valid when you tap Done.
- A start draw decides who goes first: everyone draws a tile, highest number starts (jokers and ties draw again).
- Every tile is drawn from the bag at random at the moment it is drawn (secure browser random numbers). Fox, Owl and Panda
  only see their own tiles and the table, never yours or the bag.
- Can't play? Draw a tile. First to empty their rack wins the round and collects the points left in the other racks
  (a joker counts 30). If the pool runs out and nobody can play, the fewest points left wins. A match is 4 rounds.

Move tiles by dragging (one tile, or several you've selected) or by tapping tiles and then a **+** slot, **New group**
or **Return to rack**. A tile dropped on empty table joins the group you're building if it still fits. Undo steps back
one move; Reset puts every tile back where it was at the start of your turn (Undo brings your moves back); Hint makes playable tiles bounce; Sort switches between number and colour order. The turn-order strip at the
top lights up whoever is playing, and tiles a computer player just placed keep a ring in its colour until your next move.

The sun / moon button at the top switches light and dark mode. The gear icon opens Settings (one screen): opponents Easy / Normal / Hard
(Normal also splits runs; Hard also borrows table tiles), pace, table tiles (Standard, or Fit table: tiles shrink so every group on the table shows without scrolling),
theme (Auto / Light / Dark), your record, and How to play.
A game in progress is saved in the browser.

The **?** button at the top opens Rules & combinations: every valid run and set (with jokers), the 30-point
opening, the table moves (add, complete, split, borrow, win the joker), what isn't allowed, turns and scoring,
with real screenshots in light and dark. Regenerate the screenshots after design changes with
`node tools/help-shots.cjs` (Playwright + Pillow), then copy `help/sizes.json` into `SHOT_H` in `index.html`.

Open `index.html` in any browser. No build step, no dependencies.

## Add to your Home Screen

Once GitHub Pages is on, open https://brijeshgor-cpu.github.io/bg27-tile-shift/ and:
- **iPhone / iPad (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu ⋮ → Add to Home screen (or Install app).

It opens full-screen like an app and works offline after the first visit: the game, icons, guide pictures and font
are all saved on the phone (`sw.js`), and on a weak signal it falls back to the saved copy after 3 seconds. Icons are built by `node tools/make-icons.cjs`.
