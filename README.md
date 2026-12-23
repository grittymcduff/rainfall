# Rainfall · Resonance

A standalone browser fighter with twenty playable characters, four arenas, arcade progression and stereo sound. Play with a keyboard, touchscreen or standard gamepad.

**[Play Rainfall](https://pixellabarcade.com/games/rainfall)** · **[Download the game](Rainfall-Resonance.html)** · **[Watch all 20 Ascensions with sound](preview/Ascensions.mp4)**

On GitHub, open the game file and choose **Download raw file**. Open the downloaded HTML in your browser. Start with Practice for unlimited Super and Ascension charge.

![Rainfall fighter selection](preview/roster.png)

[View all 20 Ascension illustrations](preview/Ascensions.jpg) · [Compare all ten returning fighters with the original cast in the Night Market](preview/lineup.jpg)

## Build from source

Build with Python 3.9 or newer using `python3 build.py`. Open Rainfall-Resonance.html in a modern browser. The single file includes the game art, sound bank and stereo scores. For a stable origin, run `python3 -m http.server 3000` and open http://localhost:3000/Rainfall-Resonance.html. For phones, open the game as a webpage in a current browser. Standard gamepads generally need HTTPS or localhost.

## Controls

| Action | Keyboard | Standard gamepad | Touch |
|---|---|---|---|
| Move | A / D or arrows | Left stick or D-pad | Stick left or right |
| Jump | W or up | Y | Stick up |
| Crouch | Down arrow | Left stick down | Stick down |
| Dash | S, Shift or double-tap | RB | Dash or flick twice |
| Strike | U or Space | A | Strike |
| Low | I | X | Low |
| High kick | O | B | High |
| Guard or parry | J | LB | Guard |
| Super | K | RT | Super |
| Ascension | L | Right stick click (R3) | Ascend |
| Move list | M | View | Moves |
| Pause | P or Escape | Start | Pause |
| Reset practice | R | LT | Reset |

On phones, drag the stick with your left thumb and tap or slide across attacks with your right. Return to center before jumping again. Hold down to duck a high kick. Attacking or guarding takes priority over crouching. During a fight, rapid taps and two-finger gestures stay in the game.

Press a controller button to connect. LB and RB select a mode, left and right cycle fighters, A confirms and B goes back. X toggles an unlocked alternate color. In practice use D-pad down to change arena. While paused A resumes, B quits, X toggles music and Y toggles reduced motion. Losing the active pad pauses a match.

Tap left, right, right then I + O for Tempest. Tap right, left, right then I + U for Undertow. Press the pair within 150 ms, or slide your thumb between adjacent attack buttons. Try U U O U O for Skyfall. Tap each button near the previous impact.

## Two meters

Super starts each round at 25%. Deal damage, take damage or parry to build it. Ascension starts each match empty. Land ordinary attacks, command combos or perfect parries to build it. It carries between rounds. Supers and taking damage give no Ascension. A perfect parry is worth 23% or 32% for Bodhi. A typical full Tempest earns about 45%. At 100%, approach your opponent, release guard and trigger Ascension while grounded. It spends the charge even if blocked or missed. One attempt per match. Practice gives both meters unlimited charge.

Ascensions open with a fighter portrait and an illustration unique to that attack. The seven marks below the arena light up on contact. The camera follows the launch, and the knockout score moves to the top of the screen. Landscape touch buttons dim during the automatic sequence and return on recovery. Reduced motion skips the animated artwork.

| Fighter | Super | Ascension |
|---|---|---|
| Gale | Jet Stream | Eye of the Storm |
| Cinder | Flashover | Inferno |
| Vesper | Afterimage | Star Fracture |
| Titan | Fault Line | Earthshatter |
| Relay | Short Circuit | Grid Failure |
| Bodhi | Bell Strike | Golden Lotus |
| Rime | Whiteout | Absolute Zero |
| Ronin | Red Moon | Scarlet Eclipse |
| Sol | Sunburst | Solar Flare |
| Abyss | Riptide | Event Horizon |
| Kite | Wing Shear | Sky Cathedral |
| Anvil | Pile Driver | Molten Core |
| Mantis | Scissor Lock | Jade Execution |
| Halo | Light Wheel | Crown of Dawn |
| Cobra | Fang Rush | Venom Cascade |
| Bison | Stampede | Redline Impact |
| Nova | Ion Trail | Blue Supernova |
| Wraith | Void Step | Night Procession |
| Thorn | Bramble Break | Emerald Ruin |
| Volt | Arc Reactor | Thunder Circuit |

Each fighter also has three signature techniques. Tap ← ← →, → → ← or ← → ← followed by Strike + High within the chord window. Open Moves to see their names. The inputs are literal screen directions, including for player two.

## Choose a mode

- Arcade saves a checkpoint after each match on this device. Tap Path A before the first match to switch to Path B. Beat your Echo on A or defeat Eclipse on B. Both paths award the selected fighter’s alternate color. Path B also unlocks Abyss’s Eclipse form with opening armor. Choose Abyss and toggle his color to play the form outside versus.
- Local VS supports two standard controllers or a shared keyboard. Player one moves with A/D, jumps with W and dashes with S. Player two uses arrows, numpad 456 for attacks, 123 for guard, Super and Ascension, and 0 for dash. Local play assigns the arrow keys to player two. Select both fighters before the match.
- Practice has unlimited meters. Open Moves to program four looping dummy actions. Cues advance while the dummy can act.
- More offers Survival (carry health and heal 18 per win), Time Attack, a rotating UTC Daily matchup and seven Combo Trials per fighter. Complete the trials for the Chain Master title. Arcade clears award Echo Breaker. Scores and unlocks use browser storage.
- Replay shows the last match at 20 sampled frames per second. Highlight slows the final seconds. Replays reconstruct visuals and basic impact audio, and expire when a new match starts or you close the page.
- On phones choose More → Touch Layout for size, transparency and position. Install from the arcade using a compatible browser’s app menu. Allow the first online load to finish before going offline. Storage eviction can remove the offline copy.

## Local ranked prototype

Online matchmaking stays off on the public site. For the loopback-only test server, use Node 24, run `python3 online/make_engine.py`, then `cd online && npm ci && npm start`. Open http://127.0.0.1:3067/ in two different browser profiles, choose fighters, then More → Ranked. Leaving during a match forfeits. The server pairs players in arrival order, re-simulates up to ten late ticks, broadcasts authoritative snapshots, and records Elo scores in local SQLite. Identities are browser-local. This prototype does not provide public accounts, regional queues or client prediction. Rebuild the engine after combat changes. Run `python3 online/check.py` from the root against a clean running test server.

## Source and verification

Kite through Volt use illustrated combat sheets with the same 16 poses as Relay through Abyss. Each sheet is a transparent WebP with four rows of four 320 × 320 cells. Art is centered at x = 160 with the feet on the y = 315 baseline. The two division portrait sheets supply character selection, the showcase and cinematic close-ups.

Edit game.html.in or the modules embedded by build.py and rebuild. Install Python Playwright and Chromium for testing. Scripts expect /usr/bin/chromium. The additional preview script requires FFmpeg.

- ascension.js draws the cut-ins, hit effects and result header. The five ascent-art sheets contain four illustrations each in roster order. Their positions and arcs follow the match clock and the last confirmed impact.
- ascension_test.py checks layer order, the knockout camera, both players, replay, early wins, guard, perfect parry, a miss and reduced motion.
- circuit_test.py covers the signature techniques, local versus, challenge modes, alternate boss and replay.
- verify.py checks keyboard mapping, twenty Supers, twenty Ascensions and charge persistence.
- timing.py checks hit counts, parries, spacing and command timing.
- test.py exercises the arcade ladder, save and retry, settings and other modes.
- devices.py uses simulated standard gamepad input and four emulated phone sizes.
- balance.py runs scripted pressure trials with the original four fighters.
- film.py renders a 30-second 60 fps stereo showcase with scripted inputs, preset meter values and four arenas. It uses the same mixer and combat events as gameplay, with an offline audio clock aligned to the 120 Hz simulation. Run `python3 film.py --ascensions` for an 82-second reel of all 20 finishers. It starts each clip with a full meter and an opponent at 41 HP and checks for seven hits and a knockout.

## Resonance audio

**Sound On** in a fight toggles all audio. Pause to switch the score on or off independently. With music off, stage ambience, combat and the synthetic announcer remain audible. A browser may need a click, key press or tap to start Web Audio. Music preference is saved where browser storage is available.

The game plays locally generated mono effects with position-based stereo panning. The scores and ambience are stereo. The four original 16-bar pieces use different bass lines, harmonic progressions, melodies, instruments and percussion. Rooftop has a 138 BPM bell motif over rain and thunder, Foundry uses 150 BPM distorted pulses and combustion, Night Market has a 128 BPM plucked melody with street noise and chimes, and High Pass uses suspended chords over a 144 BPM half-time rhythm with wind. The score accelerates at low health.

The mix drops behind impacts and clears space for the Ascension call, the fighter's signature sound and a rising sweep. The launch, hits, finisher and ground collision follow combat events. A blocked or missed move does not trigger a successful finisher.

Use mixer.js to change playback, scheduling and levels. The HTML build script embeds the ready-to-use assets in audio/. Regeneration is optional. Run python3 compose.py with NumPy, SciPy and FFmpeg with libmp3lame and Flite enabled to rebuild the deterministic effects, score and ambience, then python3 build.py. The processed announcer uses the local CMU Flite RMS synthetic voice. No remote audio service or streaming is required.

Run python3 audio_test.py to check real-time output in Chromium, mute, music-only toggle, pause and offline peaks for twenty Ascension signatures. Run python3 film.py --audio to render the scripted audio and event timeline without encoding video. Full film.py also produces the MP4 with stereo AAC. audio_test.py and film.py start short-lived loopback servers for the browser tests.
