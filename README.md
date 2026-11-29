# Frisbee Golf 🥏

*Also in this repo: **[Strike Night Bowling](https://skoorbydna-lab.github.io/Frisbee-Golf/bowling/)** 🎳, **[Home Run Derby](https://skoorbydna-lab.github.io/Frisbee-Golf/baseball/)** ⚾ and **[Conversion Kings](https://skoorbydna-lab.github.io/Frisbee-Golf/rugby/)** 🏉, see below.*

A first-person 3D disc golf game for phones, built with three.js.

**Play:** https://skoorbydna-lab.github.io/Frisbee-Golf/

## How to play
- **Touch the disc** and it sticks to your finger. Slide **right** for hyzer (curves left), **left** for anhyzer (curves right), centre for flat.
- **Flick up** to throw. Faster and longer flicks go further; where the flick ends sets the height and direction.
- **Drag** anywhere else to look around. **Two fingers** (or 🔭 Scout) fly the camera round the course.
- Discs skip, roll on their edge and wobble to a stop depending on how they land.

## Golf ⛳
Switch the sport at the top of the menu. Every course, round length and mode works for golf too.
- **Clubs:** Driver (~160 m), 5 Iron (~140), 9 Iron (~110), Wedge (~65), Putter — picked automatically by distance, tap to change.
- **Swipe swing:** touch below the ball, pull down for the backswing, then swipe up through the ball. Backswing length + tempo = power; swiping up-and-right slices, up-and-left hooks.
- **Motion swing (optional):** turn on 📱 Motion swing, tap below the ball, then swing the phone. Peak swing speed sets power; wrist roll in the downswing opens/closes the face. *Gentle* mode scales small wrist swings up. Needs the GitHub Pages version (motion sensors are blocked inside Claude); iPhones ask for permission once. Hold on tight — a wrist strap is best.
- **Your golfer:** a golfer stands at the ball and swings with you (shoulder turn, wrist hinge, follow-through). Clubs are modelled at their real lie angles and lengths (driver 56°, irons ~61–64°, putter 71°). Tap **🧑 Your golfer** on the menu to change name, skin, hair, cap, top, trousers, height and build; online, everyone sees each other's golfers.
- The ball bounces and rolls differently on greens, fairway, rough and sand, backspin checks it up on short grass, and putts can lip out.

## Modes
- **Tournaments:** Village Open → County Classic → National Championship against 7 CPU players.
- **Pass & play:** 2–4 players on one phone; furthest from the basket throws next.
- **Online play:** 2–4 players on their own phones. One person hosts and shares a 4-letter code; everyone else joins with it. Messages go through a free public MQTT relay (EMQX, with HiveMQ as backup), so it works on mobile data and Wi-Fi with nothing to set up. Hosts can send an invite link straight to WhatsApp.
- **Driving range:** unlimited throws at six target baskets (15–130 m) with distance lines, adjustable wind, and a breakdown of every flick (speed, length, launch angle, aim, carry, roll, drift) plus a tip.
- **Practice round.**

## Courses (54 holes)
Pick a course, then **Front 9**, **Back 9**, **All 18** or **Quick 3**, in any mode.

- **Classic** (par 66) – the original mix of open, canyon and island holes.
- **Meadowlands** (par 66) – 18 open, hilly holes with ponds, streams and woods.
- **Red Rock** (par 69) – 18 canyon holes: switchbacks, narrows and gorges to clear.
- **Coral Isles** (par 69) – 18 island holes, from single hops to five-island par 5s.
- **Shuffle** – a random, balanced 18 (six of each type) drawn from all 54 holes.

Each themed course weaves the six hand-built holes of its type in with twelve generated ones. The generated holes come from fixed seeds, so they're identical every time; `tests/gen_search.js` picked those seeds by having a bot play candidates and keeping only sane, finishable layouts.

## Files
- `index.html` – the whole game in one file (this is what GitHub Pages serves).
- `src/core.js` – courses, terrain, physics, CPU scoring (plain JS, testable in Node).
- `src/game.html` – graphics, controls, menus, multiplayer.
- `build.py` – rebuilds `index.html` from `src/`.
- `tests/` – Node tests (golf: `golf_test.js`, `motion_test.js`, `editor_test.js`): a bot plays every hole (`holes_bot.js`), round types (`rounds_test.js`), the range, and a two-phone online game with refreshes (`online_test.js`).


## Strike Night Bowling 🎳
Ten-pin bowling in the same style, in [`bowling/`](bowling/). **Play:** https://skoorbydna-lab.github.io/Frisbee-Golf/bowling/
- **Bowl:** drag sideways to line up, then touch, **pull down** (backswing) and **swing up** the lane. Let go as the timing ring closes. The swing's direction sets the line (a yellow marker shows the board at the arrows), backswing + swing speed set the pace, and bending the swing adds hook.
- **Physics:** the ball skids on the oiled front of the lane, hooks on the dry back end and rolls; the pins are real 3D rigid bodies (they wobble, trip, slide into the pit and take each other out).
- **Modes:** Play, Versus CPU (Rookie Rita, Club Carl, Pro Priya), Pass & play (2–4), Online (2–4 phones, same MQTT relay and WhatsApp invites as disc golf, rejoins after a refresh), Practice lane with speed, revs, hook and entry angle.
- **Leaderboard:** best games on this phone and a shared world board (Firebase collection `sn_games`; personal bests only).
- Build: `cd bowling && python3 build.py` (inlines `src/engine.js` into `src/game.html` → `index.html`). Tests: `node tests/score.js`, `node tests/game_test.js`, `node tests/online_test.js` (after building and extracting the scripts as in the root project).

## Home Run Derby ⚾
Side-on baseball hitting, in [`baseball/`](baseball/). **Play:** https://skoorbydna-lab.github.io/Frisbee-Golf/baseball/
- **Swing:** the ball flies in from the right edge (fastball, changeup, curveball, slider) and you swipe *through the ball*. Where the finger crosses it matters: centre is the sweet spot, underneath pops it up, over the top tops it, the very edge is a foul tip. Swipe speed is power and swipe angle the launch angle (~35° is best). Distance is measured from where you hit it.
- **Field:** plain grass, no fence or obstacles. Distance is where the ball finally stops; carry it past the 120 m line for a home run.
- **Modes:** Derby (10 swings, average ÷10), Long Haul (each hit starts where the last stopped and the total adds up; every hit makes pitches 7% faster, up to 2.2×; 3 strikes and out), Pass & play (2–4), Practice. Full screen button in the menu.
- **Leaderboard:** longest single hit (`hr_hits`: n, d, how, t) and best 10-swing average (`hr_sets`: n, a, b, how, t) in Firebase, plus this phone. Personal bests only; anything refused is kept and re-sent. Long Haul totals are stored in `hr_sets` too (a = total in km, b = hits) marked with U+2063. Season 2 (this version) marks its entries with an invisible U+2060 at the end of `how`, and the boards show only those, so the old batter-view scores are hidden.
- Build: `cd baseball && python3 build.py`. Tests: `node tests/carry.js` (engine), `node tests/ball_test.js` (a full derby by real swipes), `node tests/haul_test.js` (a Long Haul run), `node tests/cloud_test.js` (leaderboard sending), after extracting the scripts to `/tmp/hr0.js` and `/tmp/hr1.js`.

## Conversion Kings 🏉
Rugby conversion kicking, in [`rugby/`](rugby/). **Play:** https://skoorbydna-lab.github.io/Frisbee-Golf/rugby/
- **Kick:** you're behind the ball on its tee looking at the posts. Flick up: the flick's direction aims (straight up = middle of the posts), its speed is power, and curving the flick swerves the ball the way the flick curls at the end.
- **Wind:** shown by the arrow at the top (as you look at the posts) and the flags on the uprights; it pushes the ball while it flies.
- **Challenge:** a miss always repeats the same kick (same spot, same wind); each goal moves the next kick further out (10 m → 45 m+) and wider (up to 32 m off centre), and the wind gets up (to about 50 km/h). Three misses and you're out. **Practice:** no lives, retry any miss.
- **Leaderboard:** shares the Home Run Derby collections so no new Firebase rules were needed: most goals → `hr_sets` (a = goals, b = longest), longest goal → `hr_hits` (d = metres), both marked with an invisible U+2064 at the end of `how`.
- Build: `cd rugby && python3 build.py`. Tests: `node tests/kick.js` (physics and the difficulty ladder), `node tests/game_test.js` (a Challenge by real flicks, after extracting the scripts to `/tmp/ck0.js` and `/tmp/ck1.js`).

## Publishing
After building any of the games, run `python3 stamp.py` from the repo root. It stamps all three pages with a version and writes `version.txt` beside each; a phone showing an older cached copy reloads into the new one when the game opens.
