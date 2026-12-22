const STEPS = [1, 2, 5, 10]

export const getNiceTicks = (min: number, max: number, count = 4): number[] => {
  const range = max - min
  if (range <= 0) return [min]

  const rough = range / count
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = magnitude * (STEPS.find((item) => item * magnitude >= rough) ?? 10)
  const first = Math.floor(min / step)
  const last = Math.ceil(max / step)
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step)
}
