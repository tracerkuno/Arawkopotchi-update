# Arawkopotchi — Tamagotchi-style Pet Game

A mobile-friendly virtual pet game built with HTML, CSS, vanilla JavaScript/Canvas and an ASP.NET Core .NET 11 minimal API.

## Run locally in VS Code

1. Install the .NET 11 SDK.
2. Extract this project and open the project folder (the one containing `PixelPet.csproj`) in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

```powershell
dotnet restore
dotnet build
dotnet run
```

5. Open `http://localhost:5000`.

## Main features

- **Home screen** with NEW GAME and LOAD GAME. LOAD GAME continues your last pet (it shows its name, day and level); NEW GAME starts from zero and asks you to name your pet. If a pet already exists, NEW GAME asks before erasing it.
- **You name your pet.** Up to 14 characters; the name is used everywhere in the game.
- **An endless day streak.** Every day lasts 7 real minutes and the counter never stops while your pet lives. Every 7th day pays a +100 coin bonus. The seven dots in the side panel show your position inside the current week.
- **Pets can die.** Health drops when hunger or hygiene stay too low (and much faster at 0 hunger). Below 35% you get warnings and the bar turns red; at 0 your pet passes away, the save is marked as dead, and you go back to the home screen to adopt a new one. Your longest streak is remembered. A pet cannot die while the game is closed.
- **Food is not free.** A new pet starts with 10 foods in the pantry. Everything else is bought with coins in the kitchen (BUY tab). Coins come from the arcade (at least 5 per game) and the daily reward. If your pantry is empty and you cannot afford any food, a neighbour leaves an apple (at most once every 2 minutes).
- Mochi-the-cat sprite animations (idle, walk, jump, sleep, happy). Accessories follow the head as it bobs.
- Feeding: drag a snack onto the pet's mouth, or press Enter on a snack. The pet opens wide, chews in time with the chomp sounds, then smiles. There is exactly one mouth - it is part of the sprite, not an overlay.
- Rooms: living room, kitchen, bedroom, bathroom (scrub with the sponge, then rinse), arcade, shop and inventory.
- 12 mini-games, 12 awards, a daily reward, levels and coins.
- Saves: a JSON file per browser-generated player id on the server, with a localStorage copy that keeps the game playable offline. The home screen picks whichever copy is newer.
- Canvases render at your screen's real resolution, so text and art stay sharp on phones. Installable as a PWA with an offline shell.

## Publish the game with Render

1. Put the project in a **new GitHub repository** so that `Dockerfile`, `PixelPet.csproj`, `Program.cs`, `Models/`, `Services/` and `wwwroot/` are at the **top level** of the repo, not inside another folder. (This is the most common reason for a failed deploy: Render cannot find the Dockerfile.)
2. In Render choose **New + > Web Service**, connect GitHub and pick the repository.
3. Settings: **Language = Docker**, **Branch = main**, **Root Directory = blank**, **Instance Type = Free**. Open *Advanced* and set **Health Check Path = `/health`**. Do **not** add a `PORT` variable - Render sets it and the app reads it.
4. Click **Create Web Service** and watch the build log. The first build takes a few minutes. When you see "Your service is live", open the `onrender.com` link.
5. Free services go to sleep after about 15 minutes without visitors, so the first load after a break can take up to a minute.

If a deploy fails, open the service's **Logs** tab and read the last lines:

| You see | Fix |
|---|---|
| `failed to read dockerfile` / `Dockerfile: no such file` | The files are inside a sub-folder of the repo. Move them to the top level. |
| `MSB1003` or `Could not find PixelPet.csproj` | Same cause as above. |
| `Killed` / exit code `137` during the build | The free plan ran out of memory. Use **Manual Deploy > Clear build cache & deploy**. The Dockerfile already uses low-memory build flags. |
| `manifest ... not found` for `dotnet/sdk:11.0` | Change `11.0` to `10.0` in both `FROM` lines of the Dockerfile and `net11.0` to `net10.0` in `PixelPet.csproj`. |
| `No open ports detected` | The app crashed on start: scroll up in the log for the first error. Also check you did not set your own `PORT` variable. |

Saves on the free plan: the server's disk is wiped when the service restarts or redeploys, so the browser's own copy is the reliable one. A persistent disk or a database is needed for durable server saves.

## Install on mobile

The hosted site must use HTTPS for PWA installation.

- **Android:** Open the published HTTPS URL in Chrome, then use the browser's **Install app** or **Add to Home screen** option. If the in-page INSTALL button appears, it can also be used.
- **iPhone:** Open the published HTTPS URL in Safari, tap **Share**, then **Add to Home Screen**. iOS does not support the same `beforeinstallprompt` install button as Android.

The PWA manifest provides the app name/icons and standalone display mode. The service worker caches the game shell for repeat/offline loading; API saves and leaderboard updates still need an internet connection.

## Mobile testing checklist

- Test on a real Android/iPhone, not only desktop responsive mode.
- Confirm food can be dragged from the tray to Mochi's mouth.
- Confirm the correct food appears in the eating animation.
- Start a NEW GAME, give the pet a name, feed it, buy food, and check the pantry number in the header changes.
- Check LOAD GAME continues the same pet after closing the browser.
- Test all mini-games with touch (Rhythm should flash the pattern before you repeat it).
- Test portrait and landscape orientation.
- Confirm saving after refresh and after reopening the installed app.

## Important production notes

- Current server saves are separated by a random browser ID, not a verified user account. Clearing browser data creates a new local identity.
- Render's free container filesystem can reset; localStorage remains on that same browser/device. Add persistent storage/database before promising cross-device or permanent cloud saves.
- Leaderboards are public. Scores are capped on the server, but there is no real anti-cheat (the browser reports its own score and coins).
- The .NET 11 Docker image tags should be available in the deployment environment; if a platform reports an image-tag issue, verify the current Microsoft .NET 11 container tag.

## Game balance and audio

- One in-game day lasts 7 minutes (420 seconds). The seven-day journey therefore spans 49 minutes of active game time.
- Starting a mini-game costs 8 Energy and 3 Hunger.
- Active mini-game play drains an additional 0.14 Energy and 0.10 Hunger per second; ordinary time decay continues too.
- Mochi gains a small Happiness bonus for starting a game.
- Web Audio sound effects are generated in code; the first user interaction unlocks audio.

## How the feeding animation works

`wwwroot/js/sprites.js` bakes four feeding frames (closed, small open, wide open, chewing) once at load time from the normal transparent idle sprite: the painted mouth is wiped with the fur colour and a single new mouth is drawn in its place. The old `mochi-mouth-frames.png` was a fully opaque picture with a second mouth painted on it, which is what caused the extra-mouth pop-up. If you ever replace `mochi-sprites.png`, re-measure `MOUTH` and `CELL_W/CELL_H` at the top of `sprites.js` (they are in sprite-sheet pixels).

See `CHANGELOG.md` for everything that was fixed.
