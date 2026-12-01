import type { ChannelTemplate, Lang } from './types'

export const STANDS: ChannelTemplate['stand'][] = [
  'boom', 'short', 'straight', 'clip', 'none',
]

export const STAND_LABELS: Record<ChannelTemplate['stand'], { ru: string; en: string }> = {
  boom: { ru: 'журавль', en: 'boom' },
  short: { ru: 'низкая', en: 'short' },
  straight: { ru: 'прямая', en: 'straight' },
  clip: { ru: 'клипса', en: 'clip' },
  none: { ru: '—', en: '—' },
}

export function standLabel(stand: ChannelTemplate['stand'], lang: Lang = 'ru'): string {
  return STAND_LABELS[stand]?.[lang] ?? stand
}
