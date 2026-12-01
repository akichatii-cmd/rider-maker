import type { LText } from './types'

/**
 * Console profiles with factory-default I/O naming.
 * Counts and labels checked against manufacturer docs (QL/CL, X32, Wing, SQ).
 */
export interface ConsoleProfile {
  id: string
  name: string
  brand: string
  /** Max mono input processing channels usable for a rider */
  inputs: number
  /** Mix / bus count used for monitor sends (not including LR/Main) */
  mixBuses: number
  /** Alias of mixBuses — used by UI “outputs” capacity checks */
  outputs: number
  matrixBuses: number
  /** Local analog mic/line inputs on the surface */
  localInputs: number
  /** Local analog line outputs on the surface */
  localOutputs: number
  /** How many local outs are reserved for Main/Stereo by factory default */
  mainOnLocalOuts: number
  mainLabel: string
  notes: LText
  /**
   * Console channel strip label for rider channel N (1-based).
   * e.g. QL/CL → "CH 12", Wing → "Ch 12", X32 → "Ch 12"
   */
  channelLabel: (n: number) => string
  /** Factory-default input port patched to channel N */
  defaultInPort: (n: number) => string
  /** Mix/bus master label for monitor mix index N (1-based) */
  mixLabel: (n: number) => string
  /**
   * Factory-default physical/local output for mix N.
   * Empty string when that mix is not on a local jack by default (Dante/AES50 only).
   */
  defaultOutPort: (n: number) => string
}

const yamahaChannel = (n: number) => `CH ${n}`
const yamahaMix = (n: number) => `MIX ${n}`

function omniOutOrEmpty(n: number, mixOnOmni: number, prefix = 'OMNI OUT') {
  return n >= 1 && n <= mixOnOmni ? `${prefix} ${n}` : ''
}

export const CONSOLES: ConsoleProfile[] = [
  {
    id: 'ql5',
    name: 'Yamaha QL5',
    brand: 'Yamaha',
    inputs: 64,
    mixBuses: 16,
    outputs: 16,
    matrixBuses: 8,
    localInputs: 32,
    localOutputs: 16,
    mainOnLocalOuts: 2,
    mainLabel: 'STEREO L/R',
    notes: {
      ru: 'Заводской патч: CH1–32 ← INPUT1–32, CH33–64 ← DANTE1–32; OMNI1–14 ← MIX1–14, OMNI15–16 ← STEREO L/R. MATRIX1–8, MONO (C).',
      en: 'Factory: CH1–32 ← INPUT1–32, CH33–64 ← DANTE1–32; OMNI1–14 ← MIX1–14, OMNI15–16 ← STEREO L/R. MATRIX1–8, MONO (C).',
    },
    channelLabel: yamahaChannel,
    defaultInPort: (n) => (n <= 32 ? `INPUT ${n}` : `DANTE ${n - 32}`),
    mixLabel: yamahaMix,
    defaultOutPort: (n) => omniOutOrEmpty(n, 14),
  },
  {
    id: 'ql1',
    name: 'Yamaha QL1',
    brand: 'Yamaha',
    inputs: 32,
    mixBuses: 16,
    outputs: 16,
    matrixBuses: 8,
    localInputs: 16,
    localOutputs: 8,
    mainOnLocalOuts: 2,
    mainLabel: 'STEREO L/R',
    notes: {
      ru: 'Заводской патч: CH1–16 ← INPUT1–16, CH17–32 ← DANTE1–16; OMNI1–6 ← MIX1–6, OMNI7–8 ← STEREO L/R.',
      en: 'Factory: CH1–16 ← INPUT1–16, CH17–32 ← DANTE1–16; OMNI1–6 ← MIX1–6, OMNI7–8 ← STEREO L/R.',
    },
    channelLabel: yamahaChannel,
    defaultInPort: (n) => (n <= 16 ? `INPUT ${n}` : `DANTE ${n - 16}`),
    mixLabel: yamahaMix,
    defaultOutPort: (n) => omniOutOrEmpty(n, 6),
  },
  {
    id: 'cl5',
    name: 'Yamaha CL5',
    brand: 'Yamaha',
    inputs: 72,
    mixBuses: 24,
    outputs: 24,
    matrixBuses: 8,
    localInputs: 8,
    localOutputs: 8,
    mainOnLocalOuts: 2,
    mainLabel: 'STEREO L/R',
    notes: {
      ru: 'Заводской патч: CH1–64 ← DANTE1–64, CH65–72 ← OMNI IN1–8; OMNI OUT1–6 ← MIX1–6, OMNI OUT7–8 ← STEREO L/R. MIX1–24, MATRIX1–8.',
      en: 'Factory: CH1–64 ← DANTE1–64, CH65–72 ← OMNI IN1–8; OMNI OUT1–6 ← MIX1–6, OMNI OUT7–8 ← STEREO L/R. MIX1–24, MATRIX1–8.',
    },
    channelLabel: yamahaChannel,
    defaultInPort: (n) => (n <= 64 ? `DANTE ${n}` : `OMNI IN ${n - 64}`),
    mixLabel: yamahaMix,
    defaultOutPort: (n) => omniOutOrEmpty(n, 6),
  },
  {
    id: 'wing',
    name: 'Behringer Wing',
    brand: 'Behringer',
    inputs: 40,
    mixBuses: 16,
    outputs: 16,
    matrixBuses: 8,
    localInputs: 8,
    localOutputs: 8,
    mainOnLocalOuts: 0,
    mainLabel: 'MAIN M1–M4',
    notes: {
      ru: '40 input + 8 Aux (A1–A8); шины B1–B16 (стерео), матрицы MX1–MX8, мейны M1–M4. Локально 8 XLR in / 8 XLR out; остальное через AES50.',
      en: '40 input + 8 Aux (A1–A8); buses B1–B16 (stereo), matrices MX1–MX8, mains M1–M4. Local 8 XLR in / 8 XLR out; rest via AES50.',
    },
    channelLabel: (n) => `Ch ${n}`,
    defaultInPort: (n) => (n <= 8 ? `Local IN ${n}` : `AES50 ${n - 8}`),
    mixLabel: (n) => `Bus B${n}`,
    defaultOutPort: (n) => (n <= 8 ? `Local OUT ${n}` : ''),
  },
  {
    id: 'x32',
    name: 'Behringer X32',
    brand: 'Behringer',
    inputs: 32,
    mixBuses: 16,
    outputs: 16,
    matrixBuses: 6,
    localInputs: 32,
    localOutputs: 16,
    mainOnLocalOuts: 2,
    mainLabel: 'MAIN L/R',
    notes: {
      ru: 'Заводской патч: Ch1–32 ← Local XLR IN1–32; OUT1–14 ← Bus1–14, OUT15–16 ← MAIN L/R. Matrix 1–6, MAIN C.',
      en: 'Factory: Ch1–32 ← Local XLR IN1–32; OUT1–14 ← Bus1–14, OUT15–16 ← MAIN L/R. Matrix 1–6, MAIN C.',
    },
    channelLabel: (n) => `Ch ${n}`,
    defaultInPort: (n) => `IN ${n}`,
    mixLabel: (n) => `Bus ${n}`,
    defaultOutPort: (n) => (n <= 14 ? `OUT ${n}` : ''),
  },
  {
    id: 'm32',
    name: 'Midas M32',
    brand: 'Midas',
    inputs: 32,
    mixBuses: 16,
    outputs: 16,
    matrixBuses: 6,
    localInputs: 32,
    localOutputs: 16,
    mainOnLocalOuts: 2,
    mainLabel: 'MAIN L/R',
    notes: {
      ru: 'Совместим с X32 по шинам: Bus1–16, Matrix1–6, MAIN L/R/C. Заводской патч outs: OUT1–14 ← Bus1–14, OUT15–16 ← MAIN L/R.',
      en: 'X32-compatible buses: Bus1–16, Matrix1–6, MAIN L/R/C. Factory outs: OUT1–14 ← Bus1–14, OUT15–16 ← MAIN L/R.',
    },
    channelLabel: (n) => `Ch ${n}`,
    defaultInPort: (n) => `IN ${n}`,
    mixLabel: (n) => `Bus ${n}`,
    defaultOutPort: (n) => (n <= 14 ? `OUT ${n}` : ''),
  },
  {
    id: 'sq5',
    name: 'Allen & Heath SQ-5',
    brand: 'Allen & Heath',
    inputs: 48,
    mixBuses: 12,
    outputs: 12,
    matrixBuses: 3,
    localInputs: 16,
    localOutputs: 12,
    mainOnLocalOuts: 0,
    mainLabel: 'LR',
    notes: {
      ru: '48 каналов, 12 Mix (mono/stereo) + LR, 3 Matrix. Локально 16 mic XLR in, 12 XLR out. Расширение через SLink.',
      en: '48 channels, 12 Mix (mono/stereo) + LR, 3 Matrix. Local 16 mic XLR in, 12 XLR out. Expand via SLink.',
    },
    channelLabel: (n) => `CH ${n}`,
    defaultInPort: (n) => (n <= 16 ? `Local ${n}` : `SLink ${n - 16}`),
    mixLabel: (n) => `Mix ${n}`,
    defaultOutPort: (n) => (n <= 12 ? `Out ${n}` : ''),
  },
  {
    id: 'sq6',
    name: 'Allen & Heath SQ-6',
    brand: 'Allen & Heath',
    inputs: 48,
    mixBuses: 12,
    outputs: 12,
    matrixBuses: 3,
    localInputs: 24,
    localOutputs: 12,
    mainOnLocalOuts: 0,
    mainLabel: 'LR',
    notes: {
      ru: 'Как SQ-5 по шинам (12 Mix + LR, 3 Matrix), локально 24 mic XLR in / 12 XLR out.',
      en: 'Same bus layout as SQ-5 (12 Mix + LR, 3 Matrix), local 24 mic XLR in / 12 XLR out.',
    },
    channelLabel: (n) => `CH ${n}`,
    defaultInPort: (n) => (n <= 24 ? `Local ${n}` : `SLink ${n - 24}`),
    mixLabel: (n) => `Mix ${n}`,
    defaultOutPort: (n) => (n <= 12 ? `Out ${n}` : ''),
  },
  {
    id: 'generic32',
    name: 'Generic 32/16',
    brand: 'Generic',
    inputs: 32,
    mixBuses: 16,
    outputs: 16,
    matrixBuses: 0,
    localInputs: 32,
    localOutputs: 16,
    mainOnLocalOuts: 2,
    mainLabel: 'LR',
    notes: {
      ru: 'Универсальный пульт: CH / MIX / OUT без привязки к бренду.',
      en: 'Generic desk: CH / MIX / OUT without brand-specific ports.',
    },
    channelLabel: (n) => `CH ${n}`,
    defaultInPort: (n) => `IN ${n}`,
    mixLabel: (n) => `MIX ${n}`,
    defaultOutPort: (n) => (n <= 14 ? `OUT ${n}` : ''),
  },
]

export function getConsole(id: string): ConsoleProfile {
  return CONSOLES.find((c) => c.id === id) || CONSOLES[0]
}
