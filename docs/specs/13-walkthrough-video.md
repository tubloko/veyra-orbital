# 13. Walkthrough video

## Goal

The 3 to 5 minute screen recording the brief asks for: a walk through the site and one piece of code, made reproducibly by a script, with English captions and no voice.

## In scope

- A Playwright script in `video/` that drives a local production build and records the screen
- A caption track and the final MP4, assembled with ffmpeg by a script in the same directory
- An `.gitignore` entry for the output; the video itself is not committed

## Out of scope

- Voice-over, music, and any change to the site

## Design

**Recording.** 1920×1080 at 30 frames per second, against a local production build with a temporary PostgreSQL 18 database, never the hosted one, so no real cabin is taken. Movement is scripted with eased scrolling at a speed a person would use, so the motion design is visible.

**Running order, about 4 minutes.**

| Part | Content                                                                                                                  | Caption idea                                                                                                    |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| 1    | Hero: the sunrise from a cold load, held for its full three seconds                                                      | One week. 112 sunrises. A live WebGL shader, no images.                                                         |
| 2    | Journey: launch to orbit, scrubbed slowly                                                                                | The climb is scrubbed by scroll. One live WebGL context on the whole page.                                      |
| 3    | Docking approach and the station: turn by drag, choose Prograde, then Nadir                                              | A procedural 3D station. Choosing a cabin shows its window.                                                     |
| 4    | Station rows, tiers (open Charter), FAQ, return, footer                                                                  | Copy and tiers. Time is counted in sunrises.                                                                    |
| 5    | Reservation: departure, cabin, details with one validation error, submit, confirmation                                   | Validated in the browser and on the server with one schema.                                                     |
| 6    | 375 px phone width: hero, journey and one reservation step                                                               | Responsive from 375 to 1920 pixels.                                                                             |
| 7    | Reduced motion: the stacked journey stages                                                                               | Every animation has a reduced-motion equivalent.                                                                |
| 8    | Code: `src/reservations/store-reservation.ts`, the transaction, shown in a clean code view with line highlights in steps | The last cabin cannot be sold twice: one transaction, a conditional update, time limits enforced by PostgreSQL. |
| 9    | `AI_NOTES.md` and the commit history on GitHub, briefly                                                                  | Built with Claude Code: spec, independent implementer, independent reviewer.                                    |

**Captions.** Short English lines in the brand's voice, bottom left, in the site's own typefaces and colours, at least 3 seconds each, never covering the element being shown. Burned into the video.

**Code view.** A local HTML page that renders the real file with syntax highlighting in the site's colours at a readable size (at least 22 px at 1080p), and highlights the relevant lines step by step.

**Output.** H.264 MP4 under 100 MB, written to `video/output/` and handed to the author.

## Acceptance criteria

- [ ] The video lasts 3 to 5 minutes and covers every part of the running order
- [ ] Every caption is readable and on screen for at least 3 seconds; there are no typos
- [ ] Motion in the video is smooth: no dropped-frame stutter caused by the recording
- [ ] It was recorded against a temporary database; the hosted database was not touched
- [ ] Running the scripts again reproduces the video
- [ ] `pnpm check` passes with the new files

## Commits

1. `chore(video): script the walkthrough recording`
