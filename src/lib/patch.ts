import type { ConsoleProfile } from './consoles'
import type { InputRow, MonitorMix } from './types'

export interface PatchedInput extends InputRow {
  /** Console channel strip, e.g. "CH 12" / "Ch 12" */
  consoleLabel: string
  /** Factory-default input port for that channel */
  patchIn: string
  /** True when channel number exceeds console input capacity */
  overInput: boolean
}

export interface PatchedMix extends MonitorMix {
  /** 1-based mix/bus index on the console */
  busIndex: number
  /** Console bus name, e.g. "MIX 3" / "Bus B3" */
  busLabel: string
  /** Factory-default local output jack, if any */
  patchOut: string
  /** True when mix index exceeds mix-bus capacity */
  overMix: boolean
}

/** Map rider input rows onto the selected console’s channel / port names. */
export function patchInputs(console: ConsoleProfile, rows: InputRow[]): PatchedInput[] {
  return rows.map((r) => {
    const n = r.ch
    const overInput = n < 1 || n > console.inputs
    return {
      ...r,
      consoleLabel: n >= 1 ? console.channelLabel(n) : '—',
      patchIn: !overInput && n >= 1 ? console.defaultInPort(n) : '—',
      overInput,
    }
  })
}

/**
 * Map monitor mixes onto console buses in list order.
 * Auto mixes from the plot come first, then manual — same order as `useProject`.
 */
export function patchMixes(console: ConsoleProfile, mixes: MonitorMix[]): PatchedMix[] {
  return mixes.map((m, i) => {
    const busIndex = i + 1
    const overMix = busIndex > console.mixBuses
    return {
      ...m,
      busIndex,
      busLabel: console.mixLabel(busIndex),
      patchOut: !overMix ? (console.defaultOutPort(busIndex) || '—') : '—',
      overMix,
    }
  })
}

export function consoleSummary(c: ConsoleProfile, lang: 'ru' | 'en'): string {
  const parts = [
    `${c.inputs} in`,
    `${c.mixBuses} ${lang === 'en' ? 'mix' : 'микс'}`,
    c.matrixBuses ? `${c.matrixBuses} mtx` : null,
    `${c.localInputs}/${c.localOutputs} local I/O`,
    c.mainLabel,
  ].filter(Boolean)
  return parts.join(' · ')
}
