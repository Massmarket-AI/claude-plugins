// (0.7.171) How the dashboard's parts are drawn in the side panel: the money card and the link on top, then one section a part.
// Kept apart from register.tsx, which is near the size a hooks module may be. It only draws: nothing here fetches, sends or stores.
import type { RenderNode } from 'claude-code'
import type { MmHq, MmHqPart } from '../types'
import type { Els } from './card'
import { moneyCard } from './hqdraw'
import { HQ_COLOR, hqAge, hqClock, hqOrdered } from './hqpanel'

type Tone = MmHqPart['tone']

/** The money part when this surface can draw its card. ⛔ A terminal has the element and draws nothing for it: there it is a section like the others. */
const cardOf = (els: Els, hq: MmHq | null | undefined, surface: string): MmHqPart | undefined =>
  els.Svg && surface !== 'terminal' ? hq?.read?.parts.find(p => p.key === 'money') : undefined

/** The top of the panel: the money card, the way to the dashboard itself, and a line only when the numbers are old. */
export function hqTop(els: Els, hq: MmHq | null | undefined, now: number, surface: string): RenderNode | null {
  if (!hq?.read?.parts.length) return null
  const { Box, Link, Svg, Text } = els
  const money = cardOf(els, hq, surface)
  const card = money ? moneyCard(money, hqClock(hq)) : null
  const age = hqAge(hq, now)
  return (
    <Box key="mm-hq" flexDirection="column" marginBottom={1} gap="sm">
      {card && Svg ? <Svg key="mm-hq-card" source={card.svg} alt={card.alt} /> : null}
      {Link ? <Link href={hq.read.url} label="Open the dashboard" /> : null}
      {age ? <Text color="warning">{age}</Text> : null}
    </Box>
  )
}

/** A section's head: a thin line, its title with a dot only when something is wrong, and Show or Hide at the right edge. */
export function sectionHead(els: Els, at: { key: string; title: string; tone?: Tone; open: boolean; surface: string; onPress?: () => void }): RenderNode {
  const { Box, Button, Text } = els
  return (
    <Box key={`${at.key}-head`} flexDirection="column" gap="sm">
      {at.surface === 'terminal' ? null : <Box height={0.06} backgroundColor="promptBorder" />}
      <Box flexDirection="row" justifyContent="space-between" gap="sm">
        <Box flexDirection="row" gap="sm" flexShrink={1}>
          {at.tone && at.tone !== 'ok' ? <Text color={HQ_COLOR[at.tone]}>●</Text> : null}
          <Text weight="semibold">{at.title}</Text>
        </Box>
        {Button && at.onPress ? <Button key={at.key} plain dimColor label={at.open ? 'Hide' : 'Show'} onPress={at.onPress} /> : null}
      </Box>
    </Box>
  )
}

/** Every part but the one the card already shows, each closed on its title until the person opens it. */
export function hqSections(els: Els, hq: MmHq | null | undefined, opened: readonly string[], surface: string, toggle: (key: string) => void): RenderNode | null {
  const { Box, Link, Text } = els
  const onCard = cardOf(els, hq, surface)?.key
  const parts = hqOrdered(hq?.read?.parts ?? []).filter(p => p.key !== onCard)
  if (!parts.length) return null
  return (
    <Box key="mm-hq-parts" flexDirection="column" marginTop={1} gap="md">
      {parts.map(p => {
        const open = opened.includes(p.key)
        return (
          <Box key={`mm-hq-part:${p.key}`} flexDirection="column" gap="sm">
            {sectionHead(els, { key: `mm-hq-toggle:${p.key}`, title: p.title, tone: p.tone, open, surface, ...(p.rows.length ? { onPress: () => toggle(p.key) } : {}) })}
            {open
              ? p.rows.map((r, n) => (
                  <Box key={`mm-hq-row:${p.key}:${n}`} flexDirection="column" gap="xs">
                    <Box flexDirection="row" justifyContent="space-between" gap="md">
                      <Box flexShrink={1}>
                        <Text>{r.label}</Text>
                      </Box>
                      {r.value ? (
                        <Box flexShrink={0}>
                          <Text tabular weight="medium" {...(r.tone && r.tone !== 'ok' ? { color: HQ_COLOR[r.tone] } : {})}>
                            {r.value}
                          </Text>
                        </Box>
                      ) : null}
                    </Box>
                    {r.level !== undefined && surface !== 'terminal' ? (
                      <Box width="100%" height={0.3} backgroundColor="promptBorder">
                        <Box width={`${Math.max(1, r.level)}%`} height={0.3} backgroundColor="text" />
                      </Box>
                    ) : null}
                    {r.note ? (
                      <Text size="footnote" dimColor>
                        {r.note}
                      </Text>
                    ) : null}
                  </Box>
                ))
              : null}
            {open && p.url && Link ? <Link href={p.url} label={p.key === 'needs' ? 'Answer these on the dashboard' : 'See it on the dashboard'} /> : null}
          </Box>
        )
      })}
    </Box>
  )
}
