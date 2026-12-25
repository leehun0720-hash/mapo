export const themes = [
  ['a', '화이트'],
  ['b', '다크'],
  ['c', '파노라마'],
] as const
export type Theme = (typeof themes)[number][0]
export const DEFAULT_THEME: Theme = 'a'

export function theme(value: unknown): Theme {
  return themes.find(([key]) => key === value)?.[0] ?? DEFAULT_THEME
}

export const palettes = [
  ['navy', '네이비'],
  ['blue', '블루'],
  ['yellow', '옐로'],
  ['red', '레드'],
  ['green', '그린'],
] as const
export type Palette = (typeof palettes)[number][0]

export function paletteFrom(value: unknown): Palette {
  return palettes.find(([key]) => key === value)?.[0] ?? 'navy'
}

export const motionModes = [
  ['system', '기기 설정'],
  ['on', '켜기'],
  ['off', '끄기'],
] as const
export type MotionMode = (typeof motionModes)[number][0]
export function motionFrom(value: unknown): MotionMode {
  return motionModes.find(([key]) => key === value)?.[0] ?? 'system'
}
