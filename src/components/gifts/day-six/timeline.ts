import { config } from './config'

export interface TimelineThreshold {
  memoryId: string
  index: number
  progress: number
}

export const TREE_START_PROGRESS = 0.15
export const TREE_END_PROGRESS = 0.7

export const memoryThresholds: TimelineThreshold[] = config.recuerdos.map(
  (memory, index) => ({
    memoryId: memory.id,
    index,
    progress:
      TREE_START_PROGRESS +
      ((TREE_END_PROGRESS - TREE_START_PROGRESS) * (index + 1)) /
        (config.recuerdos.length + 1),
  }),
)

export function getCrossedMemoryThresholds(previous: number, current: number) {
  return memoryThresholds.filter(
    (threshold) => previous < threshold.progress && current >= threshold.progress,
  )
}
