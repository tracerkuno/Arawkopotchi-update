# What changed in v3

## New: home screen, named pets, endless streak, food economy
- **Home screen**: NEW GAME / LOAD GAME. Load continues the previous pet; New Game starts from zero (stats, coins, level, day 1, no accessories, no high scores) and asks for a name. Starting over while a pet exists asks for confirmation first. The game stays paused on the home screen. A MENU button in the header takes you back.
- **Pet names**: you choose the name (max 14 characters, tidied, HTML stripped). Every message, hint and heading uses it. The server still limits names to 20 characters.
- **Endless days**: the 7-day limit is gone (client and server). A bonus of 100 coins is paid every 7th day; the old "journey" award became Week One / Monthly Friend / Hundred Days.
- **Death**: if health reaches zero the pet dies. Warnings start below 35% health, low stats turn red, and starvation (hunger 0) hurts faster. Dead pets are saved as dead and cannot be loaded; the home screen shows a memorial and your longest streak. Pets cannot die while the game is closed (away time never takes stats below 25%).
- **Food costs coins**: 10 starter foods, a pantry counter in the header, `x3`-style counts in the tray, and a BUY tab with prices (3-15 coins). Feeding uses one item; a full pet refuses and the food is NOT used up; a missed drop does not use it up either. Saves from before the food shop get the starter pack. A safety net (an apple from a neighbour) keeps a broke, hungry player from getting stuck.

## Server (C#)
- Save model: `Alive`, `FoodInventory` (null on old saves), day limit raised from 7 to 100000, `Journeys` removed. Pantry entries are validated and capped at 99 each.

# Earlier: bug fixes and improvements (v2)

## The extra mouth when feeding
`mochi-mouth-frames.png` was a fully opaque image (white/checkerboard background included) with a *second* mouth painted under the real one. Whenever food came near Mochi the game swapped to it, so a box with a different-looking face popped up. It is gone. Feeding frames are now built from the normal transparent sprite (`js/sprites.js`) with one mouth. Food also now flies to Mochi's real mouth (it used to aim ~20px too high).

## Mini-game bugs
- **Fishing** froze after the first bite you missed (a float was compared with `=== 0`). Rewritten as a small state machine with random wait times.
- **Rhythm** never showed the pattern, so it could only be guessed. It now flashes and plays each note; taps between pads are ignored; the clock only runs on your turn.
- **Cooking** had no ingredient buttons and always asked for the same three foods. Now four real buttons and random, growing recipes.
- **Pong**: the ball could stick to the paddle and score every frame. Fixed; the ball now speeds up gently and the angle depends on where it hits.
- **Breaker**: 3 lives instead of instant game over, speed caps, bounces off the side that was actually hit.
- **Flappy Pet**: the top pipe was drawn 25px longer than where it collided.
- **Memory Match**: taps in the gaps or right of the grid opened the wrong card; the shuffle was biased.
- **Catch / Whack / Shooter**: scores could go negative, which made Mochi *lose XP and levels*. Whack-a-Mole could show a hole as gold and bomb at once.
- **Hoops**: hint text was cut off mid-sentence.
- Every game: started twice, left timers running after you closed it, and downloaded the sprite sheet separately.
- **Retry was free**, so you could farm coins without spending energy. It now costs the same as starting.

## Game / pet bugs
- Dragged food started drawn in the top-left corner for a moment.
- You could feed a sleeping pet; the food tray stayed open in every room; FEED/GAMES in the side menu only changed the room.
- "Scrubbing" the bath was a single tap. You now have to scrub back and forth.
- Sleeping never ended and the pet teleported to the bed in every room. Mochi now wakes when rested and only sleeps in the bed in the bedroom.
- The seven-day counter froze on day 7. It now finishes the journey (+200 coins) and starts again.
- Accessories floated off the face (glasses above the eyes, crown in mid-air). They are now anchored to Mochi's measured head position in every frame. Golden Bell did nothing; it now chimes. Fur colours are mutually exclusive.
- "Shooter" award label did not match what it checked. There are now 10 real awards with an AWARDS window.
- The daily reward could be blocked or missed (see Server).
- The side panels were rebuilt 8 times a second and the server was hit on every tap. Now only changed values are touched, and saves are throttled and flushed when the tab is hidden.
- Mochi gets gently hungrier while you are away (capped at 20 minutes, never below 25%).

## Server (C#)
- **Daily reward**: it used the same field the browser overwrote on every save, and it started at 08:00 for players in Manila because it used UTC. It now has its own server-owned field and uses the player's own midnight. It is a POST (a GET could be triggered by link previews).
- Saves are written atomically, corrupt save files are set aside instead of causing 500 errors, input is validated and clamped (ids, names, scores, lists), and leaderboard timestamps can no longer be forged.
- Static files: code is always revalidated, images cached for a week, responses compressed. The Dockerfile now defaults `PORT` to the port it exposes.

## Offline / PWA
- The service worker served old code forever (cache-first for everything). Code is now network-first, images cache-first, and API failures return 503 so the game knows it is offline.

## Look and feel
- Canvases render at the device's pixel ratio (text and sprites were blurry on phones), and the room picture is smoothed instead of nearest-neighbour shrunk.
- Dialogs have roles, a visible focus, Escape to close and focus return; snacks work from the keyboard; mute is remembered; duplicate font loading removed.

## Not changed on purpose
- The room picture is 16:9 but drawn into a 640x420 canvas, so it is slightly squeezed. All the tap spots (shower, lamp, sponge) are laid out against that, so I left it.
- The 💎 gem counter in the header is decorative; nothing earns or spends it.
- Coins and scores are reported by the browser, so anyone can cheat. Real anti-cheat needs accounts and server-side game logic.
