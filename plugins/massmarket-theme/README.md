# massmarket-theme

The Massmarket look for the Claude desktop app, in the paper-and-ink colors of the
massmarket.ai homepage hero.

- Light or dark as the app's own appearance setting says (the default). For light by day and dark at
  night, set the app's appearance to match the system, and the system's to automatic.
- Or `/look auto`: light from sunrise to sunset where this computer is, dark at night, from the
  computer's own time zone. This overrides the app's own setting. Since desktop 7.37 (2026-11-26) the
  desktop window goes back to the app's own setting a second after a thread opens, so where the two
  differ the window flashes between them each time you change threads. That is why it is no longer
  the default.
- By day: the hero's black gradient, soft smoke over cream, with its faint grid. At night the reverse: cream over
  black.
- The gradient fills the whole window, so the middle pane shows it at any width, with the side panels open
  or closed. It drifts slowly and at random, and never repeats.
- Move the mouse and it drags the smoke along, and lets go within about two seconds. The grid never moves.
- The prompt box gets a glow around it when you click in it or start to type: black by day, cream at night. Every
  key gives it one sharp beat, and the shade around the box spreads as you keep typing. Sending gives one stronger,
  wider pulse, then the glow goes out until you click in or type again. The beat stays within 7 points of the box,
  because the app stops a backdrop that flashes over a wider area. The glow is around the box: the app doesn't let a
  theme color the box's own border.
- The theme knows only that you typed, and when. It never looks at, keeps or logs the words.
- Your messages sit in a rounded box: paper by day and black at night, with a hairline edge
  (`/look boxes flip` turns it around: black by day, cream at night). Claude's replies and tool rows
  have no box; their words sit on the page.
- A fresh thread looks like the hero. The black spreads over more of the page as the thread fills, from 150K tokens, the
  size of a fresh thread at work, and is strongest right before the app compacts the thread. No other color is added. It reads that point from the app. If the
  app doesn't say, it uses 89% of `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, or 267K. Where our hooks offer
  to carry a thread on in a fresh one before that, the black is strongest there instead: they write that thread's size
  to `~/.claude/mm-hooks/thread-line/<session id>`. `MM_THREAD_LINE` sets one size for every thread by hand.
- A large thread that sat past its cache's life (an hour) costs more to pick up again, so it glows too, up
  to 70%. Full strength always means the thread is about to be compacted, or a fresh one offered.
- Words stay readable on all of it: 7:1 for main text and 4.5:1 for muted text, checked by a test in both
  modes (a little less where a hairline of the grid crosses a letter). That is why the black stops at the hero's own
  darkest shade.
- With Reduce Motion on, or on a computer that can't play the moving scene, a still version fills
  the window instead. Its black still spreads as the thread fills, in four steps. It has no mouse, typing or send
  glow. The Claude phone app does not draw the theme (checked 2026-12-23); the phone version in the code has never been
  seen on a phone.
- The app draws no mod's look on the new-thread screen: it appears with a thread's first message, and the same after the
  app restarts or `/clear`. No mod can change that
  ([claude-code issue 109838](https://github.com/anthropics/claude-code/issues/109838)). Nor does it draw one in a
  thread that runs on another machine (Remote Control or SSH).
- When the computer's graphics fail, the app stops the scene, and can go on hiding it by name in every later thread. So
  each thread gives the scene a name of its own, and trades it for a fresh copy six minutes after it starts, six after
  the computer wakes, and every six while the thread is in use.

## /look

| Command | What it does |
| --- | --- |
| `/look` | Says what the look is doing now, how strong the glow is, where it is full, and what a fresh thread would save over this one. |
| `/look app` | Follows the app's own light or dark setting (the default). |
| `/look auto` | Light from sunrise to sunset, dark at night, over the app's own setting. |
| `/look hours 7 19` | Fixed hours instead: light from 7, dark from 19 (any two hours from 0 to 23), over the app's own setting. |
| `/look light` | Always light, over the app's own setting. |
| `/look dark` | Always dark, over the app's own setting. |
| `/look glow on` or `/look glow off` | Turns the black's spreading as the thread fills on or off. The glow around the prompt box stays. |
| `/look preview` | Shows a full thread's strength for 20 seconds, then goes back. |
| `/look boxes match` or `/look boxes flip` | Your messages' box in the page's own colors (paper by day, black at night; the default) or the reverse (black by day, cream at night). |

The choice is kept on this computer, across threads.

## For a client's edition

Copy the mod and change the brand block at the top of `hooks/register.tsx`. Nothing else needs a color:
`hooks/backdrop.ts`, the moving scene, reads its colors from there. After an edit to that file, run
`node scripts/theme-backdrop-again.mjs` from the repository root: it rewrites `hooks/backdrop-again.ts`, the copy that
takes over when the app has stopped the first one. Then run the tests. The contrast test says
if the new colors make words hard to read.

## Install

mm-hooks installs it once on each computer, in the background after a session starts; it shows from
the next session. By hand:

```
claude plugin install massmarket-theme@massmarket --scope user
```

To stop using it, turn it off in the app's plugin settings or run
`claude plugin uninstall massmarket-theme@massmarket --scope user`. mm-hooks never installs it again on
that computer, and never turns it back on.
