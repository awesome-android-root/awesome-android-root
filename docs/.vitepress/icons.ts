/**
 * Lucide icons rendered to inline SVG at build time.
 *
 * Nav and sidebar items use `icon: 'book-open'`; landing pages use
 * `<LandingIcon name="book-open" />`. Both are replaced by the same SVG in the
 * Markdown build, so the client ships no icon JavaScript.
 */
import { __iconData as audioLines } from '@lucide/vue/dist/esm/icons/audio-lines.mjs'
import { __iconData as audioWaveform } from '@lucide/vue/dist/esm/icons/audio-waveform.mjs'
import { __iconData as book } from '@lucide/vue/dist/esm/icons/book.mjs'
import { __iconData as bookOpen } from '@lucide/vue/dist/esm/icons/book-open.mjs'
import { __iconData as bot } from '@lucide/vue/dist/esm/icons/bot.mjs'
import { __iconData as circleQuestionMark } from '@lucide/vue/dist/esm/icons/circle-question-mark.mjs'
import { __iconData as clipboardList } from '@lucide/vue/dist/esm/icons/clipboard-list.mjs'
import { __iconData as cog } from '@lucide/vue/dist/esm/icons/cog.mjs'
import { __iconData as databaseBackup } from '@lucide/vue/dist/esm/icons/database-backup.mjs'
import { __iconData as eraser } from '@lucide/vue/dist/esm/icons/eraser.mjs'
import { __iconData as eyeOff } from '@lucide/vue/dist/esm/icons/eye-off.mjs'
import { __iconData as fileText } from '@lucide/vue/dist/esm/icons/file-text.mjs'
import { __iconData as folderTree } from '@lucide/vue/dist/esm/icons/folder-tree.mjs'
import { __iconData as gamepad2 } from '@lucide/vue/dist/esm/icons/gamepad-2.mjs'
import { __iconData as gauge } from '@lucide/vue/dist/esm/icons/gauge.mjs'
import { __iconData as ghost } from '@lucide/vue/dist/esm/icons/ghost.mjs'
import { __iconData as globe } from '@lucide/vue/dist/esm/icons/globe.mjs'
import { __iconData as hardDriveDownload } from '@lucide/vue/dist/esm/icons/hard-drive-download.mjs'
import { __iconData as keyRound } from '@lucide/vue/dist/esm/icons/key-round.mjs'
import { __iconData as libraryBig } from '@lucide/vue/dist/esm/icons/library-big.mjs'
import { __iconData as lock } from '@lucide/vue/dist/esm/icons/lock.mjs'
import { __iconData as lockKeyhole } from '@lucide/vue/dist/esm/icons/lock-keyhole.mjs'
import { __iconData as lockOpen } from '@lucide/vue/dist/esm/icons/lock-open.mjs'
import { __iconData as medal } from '@lucide/vue/dist/esm/icons/medal.mjs'
import { __iconData as network } from '@lucide/vue/dist/esm/icons/network.mjs'
import { __iconData as box } from '@lucide/vue/dist/esm/icons/package.mjs'
import { __iconData as palette } from '@lucide/vue/dist/esm/icons/palette.mjs'
import { __iconData as puzzle } from '@lucide/vue/dist/esm/icons/puzzle.mjs'
import { __iconData as rocket } from '@lucide/vue/dist/esm/icons/rocket.mjs'
import { __iconData as scale } from '@lucide/vue/dist/esm/icons/scale.mjs'
import { __iconData as settings } from '@lucide/vue/dist/esm/icons/settings.mjs'
import { __iconData as shield } from '@lucide/vue/dist/esm/icons/shield.mjs'
import { __iconData as shieldCheck } from '@lucide/vue/dist/esm/icons/shield-check.mjs'
import { __iconData as shieldHalf } from '@lucide/vue/dist/esm/icons/shield-half.mjs'
import { __iconData as shieldOff } from '@lucide/vue/dist/esm/icons/shield-off.mjs'
import { __iconData as shuffle } from '@lucide/vue/dist/esm/icons/shuffle.mjs'
import { __iconData as slidersHorizontal } from '@lucide/vue/dist/esm/icons/sliders-horizontal.mjs'
import { __iconData as smartphone } from '@lucide/vue/dist/esm/icons/smartphone.mjs'
import { __iconData as sprout } from '@lucide/vue/dist/esm/icons/sprout.mjs'
import { __iconData as squareTerminal } from '@lucide/vue/dist/esm/icons/square-terminal.mjs'
import { __iconData as star } from '@lucide/vue/dist/esm/icons/star.mjs'
import { __iconData as trophy } from '@lucide/vue/dist/esm/icons/trophy.mjs'
import { __iconData as venetianMask } from '@lucide/vue/dist/esm/icons/venetian-mask.mjs'
import { __iconData as wandSparkles } from '@lucide/vue/dist/esm/icons/wand-sparkles.mjs'
import { __iconData as wrench } from '@lucide/vue/dist/esm/icons/wrench.mjs'
import { __iconData as zap } from '@lucide/vue/dist/esm/icons/zap.mjs'
import type { LucideIconData } from '@lucide/vue'

const ICONS = {
  'audio-lines': audioLines, 'audio-waveform': audioWaveform, book, 'book-open': bookOpen,
  bot, 'circle-help': circleQuestionMark, 'circle-question-mark': circleQuestionMark,
  'clipboard-list': clipboardList, cog, 'database-backup': databaseBackup, eraser,
  'eye-off': eyeOff, 'file-text': fileText, 'folder-tree': folderTree, 'gamepad-2': gamepad2,
  gauge, ghost, globe, 'hard-drive-download': hardDriveDownload, 'key-round': keyRound,
  'library-big': libraryBig, lock, 'lock-keyhole': lockKeyhole, 'lock-open': lockOpen,
  box, medal, network, package: box, palette, puzzle, rocket, scale, settings,
  shield, 'shield-check': shieldCheck, 'shield-half': shieldHalf, 'shield-off': shieldOff,
  shuffle, 'sliders-horizontal': slidersHorizontal, smartphone, sprout,
  'square-terminal': squareTerminal, star, trophy, unlock: lockOpen,
  'venetian-mask': venetianMask, 'wand-sparkles': wandSparkles, wrench, zap
}

export type IconName = keyof typeof ICONS

interface SvgOptions {
  className?: string
  size?: number
  strokeWidth?: number
}

/** One Lucide icon as a self-contained SVG element. */
export function iconSvg(name: string, { className, size, strokeWidth = 2 }: SvgOptions = {}): string {
  const icon = ICONS[name as keyof typeof ICONS] as LucideIconData | undefined
  if (!icon) throw new Error(`Unknown icon "${name}"`)
  const attrs = [
    className && `class="${className}"`,
    size && `width="${size}" height="${size}"`,
    'viewBox="0 0 24 24" fill="none" stroke="currentColor"',
    `stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"`,
    'aria-hidden="true"'
  ].filter(Boolean).join(' ')
  const body = icon.node.map(([tag, attributes]) => `<${tag} ${Object.entries(attributes)
    .filter(([key]) => key !== 'key')
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ')} />`).join('')
  return `<svg ${attrs}>${body}</svg>`
}

function prependIcon(text: string, name: string): string {
  return `<span class="navicon" aria-hidden="true">${iconSvg(name)}</span> ${text}`
}

/** Replaces the `icon` key of every config item with inline SVG in its `text`. */
type Decorated<T> = T extends readonly unknown[] ? { [K in keyof T]: Decorated<T[K]> }
  : T extends object ? { [K in keyof T as K extends 'icon' ? never : K]: Decorated<T[K]> } : T

export function withIcons<T>(node: T): Decorated<T>
export function withIcons(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(withIcons)
  if (!node || typeof node !== 'object') return node

  const record = node as Record<string, unknown>
  const { icon } = record
  if (typeof icon === 'string' && typeof record.text !== 'string') {
    throw new Error(`Item with icon "${icon}" requires a string text field`)
  }
  return Object.fromEntries(
    Object.entries(record).flatMap(([key, value]) => {
      if (key === 'icon') return []
      if (key === 'text' && typeof icon === 'string') return [[key, prependIcon(String(value), icon)]]
      return [[key, withIcons(value)]]
    })
  )
}
