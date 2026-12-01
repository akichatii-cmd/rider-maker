/** Pixels per stage meter on the plot canvas */
export const PX_PER_M = 64

export function plotSize(stageW: number, stageD: number) {
  return { w: stageW * PX_PER_M, h: stageD * PX_PER_M }
}
