export const MAX_MIN_SIZE_MB = 1048576

const BYTES_PER_MB = 1024 * 1024

export function normalizeMinSizeMB(value: unknown): number {
  const size = Number(value)
  if (!Number.isFinite(size) || size <= 0) return 0
  return Math.min(MAX_MIN_SIZE_MB, Math.floor(size))
}

export function taskSizeBytes(task: any): number {
  const total = Number(task?.totalBytes || task?.sizeWhenDone)
  return Number.isFinite(total) && total > 0 ? total : 0
}

export function shouldNotifyBySize(task: any, minSizeMB: unknown): boolean {
  const minSize = normalizeMinSizeMB(minSizeMB)
  if (minSize === 0) return true

  const size = taskSizeBytes(task)
  if (size === 0) return true

  return size >= minSize * BYTES_PER_MB
}
