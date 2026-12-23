# massmarket-theme

The Massmarket look for the Claude desktop and mobile apps, in the paper-and-ink colors of the
massmarket.ai homepage hero.

- Light or dark as the app's own appearance setting says (the default). For light by day and dark at
  night, set the app's appearance to match the system, and the system's to automatic.
- Or `/look auto`: light from sunrise to sunset where this computer is, dark at night, from the
  computer's own time zone. This overrides the app's own setting. Since desktop 7.37 (2026-11-26) the
  desktop window goes back to the app's own setting a second after a thread opens, so where the two
  differ the window flashes between them each time you change threads. That is why it is no longer
  the default.
- By day: a cream and gray mesh over the hero's faint grid. At night: warm ink with low cream light.
- The mesh fills the whole window, so the middle pane shows color at any width, with the side panels open
  or closed. It drifts slowly and at random, and never repeats.
- Move the mouse and the color bends and brightens around it. It settles within about a second.
- The prompt box gets a soft light around it when you click in it or start to type: cream at night, and by day
  a gray edge, since light can't show on a cream page. Each key lifts the light a little; fast typing holds it steady. Sending gives one stronger, wider pulse, then the light
  goes out until you click in or type again. The light is around the box: the app doesn't let a theme color
  the box's own border.
- The theme knows only that you typed, and when. It never looks at, keeps or logs the words.
- Your messages sit in a rounded box: paper by day and black at night, with a hairline edge
  (`/look boxes flip` turns it around: black by day, cream at night). Claude's replies and tool rows
  have no box; their words sit on the page.
- The mesh deepens in its own cream and gray as the thread fills. No other color is added. It starts at 150K tokens, the size of a fresh thread at
  work, and is strongest right before the app compacts the thread. It reads that point from the app. If the
  app doesn't say, it uses 89% of `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, or 267K. If `MM_THREAD_LINE` is set to
  a lower number of tokens, that is the line instead.
- A large thread that sat past its cache's life (an hour) costs more to pick up again, so it glows too, up
  to 70%. Full strength always means the thread is about to be compacted, or a fresh one offered.
- Words stay readable on all of it: 7:1 for main text and 4.5:1 for muted text, checked by a test in both
  modes.
- On phones, with Reduce Motion on, or on a computer that can't play the moving scene, a still version fills
  the window instead. It still deepens as the thread fills, in four steps. It has no mouse, typing or send
  light. On phones it drifts gently unless motion is reduced.

## /look

| Command | What it does |
| --- | --- |
| `/look` | Says what the look is doing now, how strong the glow is, where it is full, and what a fresh thread would save over this one. |
| `/look app` | Follows the app's own light or dark setting (the default). |
| `/look auto` | Light from sunrise to sunset, dark at night, over the app's own setting. |
| `/look hours 7 19` | Fixed hours instead: light from 7, dark from 19 (any two hours from 0 to 23), over the app's own setting. |
| `/look light` | Always light, over the app's own setting. |
| `/look dark` | Always dark, over the app's own setting. |
| `/look glow on` or `/look glow off` | Turns the mesh's deepening as the thread fills on or off. The light around the prompt box stays. |
| `/look boxes match` or `/look boxes flip` | Your messages' box in the page's own colors (paper by day, black at night; the default) or the reverse (black by day, cream at night). |

The choice is kept on this computer, across threads.

## For a client's edition

Copy the mod and change the brand block at the top of `hooks/register.tsx`. Nothing else needs a color:
`hooks/backdrop.ts`, the moving scene, reads its colors from there. Then run the tests. The contrast test says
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
